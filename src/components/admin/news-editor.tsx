import { useMemo, useState } from "react";
import { useRouter } from "@tanstack/react-router";

import { removeNews, saveNews } from "../../lib/admin";
import type { NewsStory } from "../../lib/content";
import { ImageField, PublishSwitch, TextAreaField, TextField } from "./fields";
import { EditorFrame, EditorSection } from "./editor-chrome";

const SECTIONS = [
  { id: "story", label: "The story" },
  { id: "photograph", label: "Photograph & link" },
];

/**
 * Create and edit news stories — the cards on /news.
 *
 * Far smaller than the project editor because a story is a photograph, a date, a
 * headline and a paragraph. Anything longer belongs on a project page.
 */

type NewsForm = {
  id: string;
  title: string;
  date: string;
  sortDate: string;
  body: string;
  image: string;
  link: string;
  published: boolean;
};

const today = () => new Date().toISOString().slice(0, 10);

function longDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function blank(): NewsForm {
  return {
    id: "",
    title: "",
    date: longDate(today()),
    sortDate: today(),
    body: "",
    image: "",
    link: "",
    published: false,
  };
}

export function NewsEditor({ story, onClose }: { story: NewsStory | null; onClose: () => void }) {
  const router = useRouter();
  const existing = story !== null;
  const [initial] = useState<NewsForm>(() =>
    story ? { ...story, link: story.link ?? "" } : blank(),
  );
  const [form, setForm] = useState<NewsForm>(initial);
  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof NewsForm>(key: K, value: NewsForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const setDate = (iso: string) =>
    setForm((current) => ({
      ...current,
      sortDate: iso,
      date:
        current.date === longDate(current.sortDate) || !current.date.trim()
          ? longDate(iso)
          : current.date,
    }));

  async function save() {
    setBusy(true);
    setError(null);
    const result = await saveNews({ data: { ...form, link: form.link.trim() || null } });
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    await router.invalidate();
    onClose();
  }

  async function destroy() {
    if (!existing) return onClose();
    setBusy(true);
    setError(null);
    const result = await removeNews({ data: form.id });
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    await router.invalidate();
    onClose();
  }

  return (
    <EditorFrame
      kind="stories"
      title={existing ? form.title || form.id : form.title || "New story"}
      published={form.published}
      publishControl={
        <PublishSwitch
          checked={form.published}
          onChange={(value) => set("published", value)}
          onLabel="Shown on /news as soon as it is saved."
          offLabel="Visible only here until it is published."
        />
      }
      existing={existing}
      dirty={dirty}
      busy={busy}
      error={error}
      liveHref={existing && story?.published ? `/news#${story.id}` : undefined}
      sections={SECTIONS}
      onClose={onClose}
      onSave={save}
      onDelete={destroy}
      deleteLabel="Delete this story"
    >
      <EditorSection
        id="story"
        title="The story"
        description="A headline, a date and a paragraph — as the card on /news shows it."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <TextField
            label="Headline"
            value={form.title}
            onChange={(value) => set("title", value)}
            className="md:col-span-2"
          />
          <TextField
            label="Reference"
            value={form.id}
            onChange={(value) => set("id", value)}
            disabled={existing}
            placeholder="community-hub"
            hint={
              existing
                ? "Fixed once created — it is the anchor this story is linked to."
                : "Lowercase words joined by hyphens. Identifies the story on the page."
            }
            className="md:col-span-2"
          />
          <TextField
            label="Date"
            type="date"
            value={form.sortDate}
            onChange={setDate}
            hint="Orders the stories — newest first."
          />
          <TextField
            label="Date as written"
            value={form.date}
            onChange={(value) => set("date", value)}
            hint="Shown on the card."
          />
          <TextAreaField
            label="Story"
            value={form.body}
            onChange={(value) => set("body", value)}
            rows={4}
            hint="Two lines are shown on the card; keep it to the point."
            className="md:col-span-2"
          />
        </div>
      </EditorSection>

      <EditorSection
        id="photograph"
        title="Photograph & link"
        description="The image on the card, and where “Read story” leads."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <ImageField
            label="Photograph"
            value={form.image}
            onChange={(value) => set("image", value)}
            uploadPrefix="news"
          />
          <TextField
            label="Link"
            type="url"
            value={form.link}
            onChange={(value) => set("link", value)}
            placeholder="/projects/krofrom-christmas-outreach"
            hint="Optional. Where “Read story” goes — a project page, say. Left empty, the card stands on its own."
          />
        </div>
      </EditorSection>
    </EditorFrame>
  );
}
