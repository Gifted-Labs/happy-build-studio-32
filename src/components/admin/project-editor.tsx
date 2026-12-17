import { useMemo, useState } from "react";
import { useRouter } from "@tanstack/react-router";

import { removeProject, saveProject } from "../../lib/admin";
import { isUpcoming, type Project, type ProjectSupport } from "../../lib/content";
import {
  Field,
  GalleryEditor,
  ImageField,
  PublishSwitch,
  Repeater,
  TextAreaField,
  TextField,
} from "./fields";
import { EditorFrame, EditorSection } from "./editor-chrome";

/**
 * Create and edit outreaches.
 *
 * The form mirrors the project page section by section, because the person
 * filling it in is describing an event they ran, not populating a database —
 * the labels name what each field becomes on the page.
 */

type Metric = { icon: string; value: string; label: string };
type Expectation = { icon: string; title: string; body: string };
type Step = { title: string; body: string; detail: string };
type Faq = { question: string; answer: string };
type Photo = { id: string; src: string; alt: string };

/** The editor's sections, in page order, for the jump list beside the form. */
const SECTIONS = [
  { id: "details", label: "Details" },
  { id: "support", label: "Support needed" },
  { id: "story", label: "Summary & story" },
  { id: "photographs", label: "Photographs" },
  { id: "figures", label: "Impact figures" },
  { id: "guided", label: "What guided it" },
  { id: "steps", label: "How it happened" },
  { id: "questions", label: "Questions" },
];

type ProjectForm = {
  slug: string;
  shortTitle: string;
  title: string;
  category: string;
  date: string;
  sortDate: string;
  location: string;
  status: string;
  heroImage: string;
  secondaryImage: string;
  summary: string;
  published: boolean;
  /** Blank-line separated; one paragraph per block, as the page renders them. */
  description: string;
  metrics: Metric[];
  expectations: Expectation[];
  steps: Step[];
  faqs: Faq[];
  gallery: Photo[];
  /** Whole cedis, as typed; blank means no target. */
  goalAmount: string;
  raisedAmount: string;
  volunteersNeeded: string;
  /** One item per line. */
  needs: string;
};

/**
 * The statuses the site understands. "Upcoming" is the one that matters: it
 * turns the page into an appeal, with the support targets and contribution forms.
 */
const STATUSES = ["Completed", "Upcoming"];

const today = () => new Date().toISOString().slice(0, 10);

/** "2025-12-25" → "December 25, 2025", the form the site writes dates in. */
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

function blank(): ProjectForm {
  return {
    slug: "",
    shortTitle: "",
    title: "",
    category: "Community",
    date: longDate(today()),
    sortDate: today(),
    location: "",
    status: "Completed",
    heroImage: "",
    secondaryImage: "",
    summary: "",
    // New outreaches start as drafts: a half-written page should never be one
    // save away from being the live one.
    published: false,
    description: "",
    metrics: [],
    expectations: [],
    steps: [],
    faqs: [],
    gallery: [],
    goalAmount: "",
    raisedAmount: "",
    volunteersNeeded: "",
    needs: "",
  };
}

function fromProject({ support: _support, ...project }: Project): ProjectForm {
  return {
    ...project,
    goalAmount: project.goalAmount?.toString() ?? "",
    raisedAmount: project.raisedAmount ? project.raisedAmount.toString() : "",
    volunteersNeeded: project.volunteersNeeded?.toString() ?? "",
    needs: project.needs.join("\n"),
    description: project.description.join("\n\n"),
    faqs: project.faqs.map(([question, answer]) => ({ question, answer })),
    gallery: project.gallery.map((photo) => ({ ...photo })),
    metrics: project.metrics.map((metric) => ({ ...metric })),
    expectations: project.expectations.map((item) => ({ ...item })),
    steps: project.steps.map((step) => ({ ...step })),
  };
}

/** Digits only, so "GH₵ 5,000" saves as 5000; blank (or nothing numeric) is null. */
function wholeNumber(value: string): number | null {
  const digits = value.replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
}

/** Drop rows the editor added and left empty rather than failing validation. */
function toInput(form: ProjectForm) {
  return {
    ...form,
    goalAmount: wholeNumber(form.goalAmount),
    raisedAmount: wholeNumber(form.raisedAmount) ?? 0,
    volunteersNeeded: wholeNumber(form.volunteersNeeded),
    needs: form.needs
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean),
    description: form.description
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    metrics: form.metrics.filter((metric) => metric.value.trim() && metric.label.trim()),
    expectations: form.expectations.filter((item) => item.title.trim() && item.body.trim()),
    steps: form.steps.filter((step) => step.title.trim() && step.body.trim()),
    faqs: form.faqs
      .filter((faq) => faq.question.trim() && faq.answer.trim())
      .map((faq) => [faq.question, faq.answer] as [string, string]),
    gallery: form.gallery
      .filter((photo) => photo.src.trim())
      // A row added in the editor has no id yet; the gallery is rewritten
      // wholesale on save, so one only has to be stable within this list.
      .map((photo) => ({ ...photo, id: photo.id || crypto.randomUUID() })),
  };
}

export function ProjectEditor({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const existing = project !== null;
  const [initial] = useState<ProjectForm>(() => (project ? fromProject(project) : blank()));
  const [form, setForm] = useState<ProjectForm>(initial);
  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initial), [form, initial]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  // Photographs are filed under the outreach they belong to, so the bucket stays
  // browsable. Before the address has been typed they go to a holding folder.
  const uploadPrefix = `projects/${form.slug.trim() || "unsorted"}`;

  /**
   * The date drives two fields: the one the page shows and the one the listing
   * orders by. Rewriting the display text alongside it saves retyping, but only
   * while it still matches — once it has been worded by hand it is left alone.
   */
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
    const result = await saveProject({ data: toInput(form) });
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    // Re-run the route loader so the list reflects what was just written,
    // rather than the client's idea of it.
    await router.invalidate();
    onClose();
  }

  async function destroy() {
    if (!existing) return onClose();
    setBusy(true);
    setError(null);
    const result = await removeProject({ data: form.slug });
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
      kind="outreaches"
      title={existing ? form.shortTitle || form.slug : form.shortTitle || "New outreach"}
      published={form.published}
      publishControl={
        <PublishSwitch
          checked={form.published}
          onChange={(value) => set("published", value)}
          onLabel="Listed on /projects and in the sitemap as soon as it is saved."
          offLabel="Visible only here until it is published."
        />
      }
      existing={existing}
      dirty={dirty}
      busy={busy}
      error={error}
      liveHref={existing && project?.published ? `/projects/${project.slug}` : undefined}
      sections={SECTIONS}
      onClose={onClose}
      onSave={save}
      onDelete={destroy}
      deleteLabel="Delete this outreach"
    >
      <EditorSection
        id="details"
        title="Details"
        description="What the outreach was, and when and where it happened."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <TextField
            label="Short title"
            value={form.shortTitle}
            onChange={(value) => set("shortTitle", value)}
            placeholder="Krofrom Christmas Outreach"
            hint="Used on cards and in the sidebar."
          />
          <TextField
            label="Web address"
            value={form.slug}
            onChange={(value) => set("slug", value)}
            disabled={existing}
            placeholder="krofrom-christmas-outreach"
            hint={
              existing
                ? "Fixed once created — changing it would break every link to this page."
                : "Lowercase words joined by hyphens. The page will live at /projects/<this>."
            }
          />
          <TextField
            label="Full title"
            value={form.title}
            onChange={(value) => set("title", value)}
            hint="The heading at the top of the project page."
            className="md:col-span-2"
          />
          <TextField
            label="Category"
            value={form.category}
            onChange={(value) => set("category", value)}
            hint="Education, Community, Children & Welfare…"
          />
          <TextField
            label="Location"
            value={form.location}
            onChange={(value) => set("location", value)}
            placeholder="Krofrom, Kumasi"
          />
          <TextField
            label="Date"
            type="date"
            value={form.sortDate}
            onChange={setDate}
            hint="Orders the outreach in the listing — newest first."
          />
          <TextField
            label="Date as written"
            value={form.date}
            onChange={(value) => set("date", value)}
            hint="Shown on the page. Filled in from the date; reword it freely."
          />
          <StatusField value={form.status} onChange={(value) => set("status", value)} />
        </div>
      </EditorSection>

      <EditorSection
        id="support"
        title="Support needed"
        description={
          isUpcoming(form)
            ? "What this upcoming project is asking for. Its page shows these targets beside forms to give money or items, or to volunteer."
            : "Only used while the status is Upcoming. Set the status to Upcoming to take contributions on this project's page."
        }
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <TextField
            label="Fundraising goal (GH₵)"
            value={form.goalAmount}
            onChange={(value) => set("goalAmount", value)}
            placeholder="5000"
            hint="Leave blank if the project is not raising money."
          />
          <TextField
            label="Raised so far (GH₵)"
            value={form.raisedAmount}
            onChange={(value) => set("raisedAmount", value)}
            placeholder="0"
            hint="Money that has actually arrived. Pledges on the site are not added automatically."
          />
          <TextField
            label="Volunteers needed"
            value={form.volunteersNeeded}
            onChange={(value) => set("volunteersNeeded", value)}
            placeholder="15"
            hint="Leave blank if the project is not asking for volunteers."
          />
          <TextAreaField
            label="Items needed"
            value={form.needs}
            onChange={(value) => set("needs", value)}
            rows={5}
            placeholder={"Exercise books\nSanitary pads\nBags of rice"}
            hint="One item per line. Shown as a list on the page, beside a form to donate items."
            className="md:col-span-3"
          />
        </div>
        {project && isUpcoming(project) ? <SupportCounts support={project.support} /> : null}
      </EditorSection>

      <EditorSection
        id="story"
        title="Summary & story"
        description="The introduction everyone reads, and the full account below it."
      >
        <div className="space-y-5">
          <TextAreaField
            label="Summary"
            value={form.summary}
            onChange={(value) => set("summary", value)}
            rows={3}
            maxLength={700}
            hint="One or two sentences. Used on the card, the page intro, and when the link is shared."
          />
          <TextAreaField
            label="Description"
            value={form.description}
            onChange={(value) => set("description", value)}
            rows={10}
            hint="Leave a blank line between paragraphs."
          />
        </div>
      </EditorSection>

      <EditorSection
        id="photographs"
        title="Photographs"
        description="Location data is removed from every photograph before it is stored."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <ImageField
            label="Main photograph"
            hint="Leads the project page and the card in the listing."
            value={form.heroImage}
            onChange={(value) => set("heroImage", value)}
            uploadPrefix={uploadPrefix}
          />
          <ImageField
            label="Supporting photograph"
            hint="Shown beside the summary further down the page."
            value={form.secondaryImage}
            onChange={(value) => set("secondaryImage", value)}
            uploadPrefix={uploadPrefix}
          />
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <GalleryEditor
            value={form.gallery}
            onChange={(value) => set("gallery", value)}
            uploadPrefix={uploadPrefix}
            mainImage={form.heroImage}
            onMakeMain={(src) => set("heroImage", src)}
          />
        </div>
      </EditorSection>

      <EditorSection
        id="figures"
        title="Impact figures"
        description="Only numbers the foundation actually recorded. An invented figure on a charity's page is worse than none."
      >
        <Repeater<Metric>
          value={form.metrics}
          onChange={(value) => set("metrics", value)}
          columns={[
            { key: "value", label: "Figure", placeholder: "100+", width: "w-full sm:w-32" },
            { key: "label", label: "What it counts", placeholder: "Plates of food served" },
            { key: "icon", label: "Icon", placeholder: "restaurant", width: "w-full sm:w-40" },
          ]}
          empty={{ icon: "volunteer_activism", value: "", label: "" }}
          addLabel="Add a figure"
        />
      </EditorSection>

      <EditorSection
        id="guided"
        title="What guided the outreach"
        description="The principles behind the day, shown as cards on the page."
      >
        <Repeater<Expectation>
          value={form.expectations}
          onChange={(value) => set("expectations", value)}
          columns={[
            { key: "title", label: "Heading" },
            { key: "icon", label: "Icon", placeholder: "diversity_3", width: "w-full sm:w-40" },
            { key: "body", label: "Detail", textarea: true, width: "w-full" },
          ]}
          empty={{ icon: "volunteer_activism", title: "", body: "" }}
          addLabel="Add a point"
        />
      </EditorSection>

      <EditorSection
        id="steps"
        title="How it happened"
        description="The steps listed down the project page, in order."
      >
        <Repeater<Step>
          value={form.steps}
          onChange={(value) => set("steps", value)}
          columns={[
            { key: "title", label: "Step", width: "w-full" },
            { key: "body", label: "What happened", textarea: true },
            { key: "detail", label: "Why it mattered", textarea: true },
          ]}
          empty={{ title: "", body: "", detail: "" }}
          addLabel="Add a step"
        />
      </EditorSection>

      <EditorSection
        id="questions"
        title="Questions and answers"
        description="Shown at the foot of the project page."
      >
        <Repeater<Faq>
          value={form.faqs}
          onChange={(value) => set("faqs", value)}
          columns={[
            { key: "question", label: "Question", width: "w-full" },
            { key: "answer", label: "Answer", textarea: true, width: "w-full" },
          ]}
          empty={{ question: "", answer: "" }}
          addLabel="Add a question"
        />
      </EditorSection>
    </EditorFrame>
  );
}

function StatusField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  // An older row may carry a status outside the list; keep it selectable rather
  // than silently rewriting it the moment the editor opens.
  const options = STATUSES.includes(value) || !value ? STATUSES : [...STATUSES, value];
  return (
    <Field
      label="Status"
      htmlFor="project-status"
      hint="Upcoming projects are listed as appeals and take donations and volunteers."
    >
      <select
        id="project-status"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** What has come in through the project's page so far, for the team's reference. */
function SupportCounts({ support }: { support: ProjectSupport }) {
  return (
    <p className="mt-6 rounded-lg bg-slate-50 px-4 py-3 text-[13px] text-slate-600">
      Through this project's page so far:{" "}
      <strong className="font-semibold text-slate-800">
        {support.volunteers} volunteer {support.volunteers === 1 ? "sign-up" : "sign-ups"}
      </strong>{" "}
      and{" "}
      <strong className="font-semibold text-slate-800">
        {support.pledges} {support.pledges === 1 ? "pledge" : "pledges"}
      </strong>
      . Each one is in Submissions, marked with this project.
    </p>
  );
}
