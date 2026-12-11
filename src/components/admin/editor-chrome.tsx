import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ExternalLink, Loader2, TriangleAlert } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Panel, PanelHeader, StatusPill } from "./shell";

/**
 * The frame shared by the outreach and news editors.
 *
 * Both are the same shape — a heading that says what is being edited and whether
 * it is live, a stack of sections, and one panel holding the publish switch and
 * Save. Holding that here keeps the two editors to the fields that differ, and
 * means Save behaves identically in both.
 */

export type EditorSectionLink = { id: string; label: string };

export function EditorSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    // scroll-mt clears the sticky header when jumped to from the section list.
    <Panel id={id} className="scroll-mt-24">
      <PanelHeader title={title} description={description} />
      <div className="p-5 md:p-6">{children}</div>
    </Panel>
  );
}

export function EditorFrame({
  kind,
  title,
  published,
  publishControl,
  existing,
  dirty,
  busy,
  error,
  liveHref,
  sections,
  onClose,
  onSave,
  onDelete,
  deleteLabel,
  children,
}: {
  /** What is being edited, for the back link: "outreaches", "stories". */
  kind: string;
  title: string;
  published: boolean;
  /** The publish switch, rendered in the side panel. */
  publishControl: ReactNode;
  existing: boolean;
  /** Whether the form differs from what was loaded. */
  dirty: boolean;
  busy: boolean;
  error: string | null;
  /** The public page, once there is one to look at. */
  liveHref?: string;
  sections: EditorSectionLink[];
  onClose: () => void;
  onSave: () => void;
  onDelete: () => void;
  deleteLabel: string;
  children: ReactNode;
}) {
  // Closing the tab on unsaved work loses it without a word otherwise.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const saveLabel = busy ? "Saving…" : existing ? "Save changes" : "Create";

  return (
    <div className="pb-24 lg:pb-4">
      <button
        type="button"
        onClick={onClose}
        className="-ml-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[13px] font-medium text-slate-500 transition-colors hover:text-navy-900"
      >
        <ChevronLeft className="size-4" aria-hidden />
        All {kind}
      </button>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h2 className="min-w-0 flex-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-[28px]">
          {title}
        </h2>
        <StatusPill published={published} />
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>{error}</p>
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-6">{children}</div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Panel className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Visibility
            </p>
            <div className="mt-3">{publishControl}</div>

            <Button
              onClick={onSave}
              disabled={busy}
              className="mt-4 hidden h-10 w-full bg-navy-900 font-semibold hover:bg-navy-800 lg:flex"
            >
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : null}
              {saveLabel}
            </Button>
            <div className="mt-2 hidden items-center justify-between lg:flex">
              <SaveState dirty={dirty} />
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="text-xs font-medium text-slate-500 hover:text-navy-900"
              >
                Cancel
              </button>
            </div>

            {liveHref ? (
              <a
                href={liveHref}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-navy-900"
              >
                View on site
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            ) : null}
          </Panel>

          {sections.length > 1 ? <SectionNav sections={sections} /> : null}

          {existing ? (
            <Panel className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Danger zone
              </p>
              <div className="mt-2">
                <ConfirmDelete label={deleteLabel} onConfirm={onDelete} disabled={busy} />
              </div>
            </Panel>
          ) : null}
        </aside>
      </div>

      {/* On small screens the side panel sits below a long form, so Save rides
          along at the bottom of the screen instead. */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <SaveState dirty={dirty} />
        <Button variant="ghost" onClick={onClose} disabled={busy} className="ml-auto">
          Cancel
        </Button>
        <Button onClick={onSave} disabled={busy} className="bg-navy-900 hover:bg-navy-800">
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}

function SaveState({ dirty }: { dirty: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs",
        dirty ? "font-medium text-amber-700" : "text-slate-400",
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full", dirty ? "bg-amber-500" : "bg-slate-300")}
      />
      {dirty ? "Unsaved changes" : "No changes"}
    </span>
  );
}

/** Jump links to each section, marking the one being read. */
function SectionNav({ sections }: { sections: EditorSectionLink[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -55% 0px" },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <Panel className="hidden p-2 lg:block">
      <p className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        On this page
      </p>
      <nav aria-label="Editor sections">
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(event) => {
              event.preventDefault();
              document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
              setActive(id);
            }}
            className={cn(
              "block rounded-lg px-2 py-1.5 text-[13px] transition-colors",
              active === id
                ? "bg-slate-100 font-semibold text-navy-900"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
            )}
          >
            {label}
          </a>
        ))}
      </nav>
    </Panel>
  );
}

/**
 * Deletion behind a second click rather than a browser `confirm()`, which blocks
 * the page and reads as a system error rather than a decision.
 */
export function ConfirmDelete({
  label,
  onConfirm,
  disabled,
}: {
  label: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [armed, setArmed] = useState(false);

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        disabled={disabled}
        className="w-full rounded-lg px-2 py-2 text-left text-[13px] font-medium text-destructive transition-colors hover:bg-destructive/5"
      >
        {label}
      </button>
    );
  }

  return (
    <div className="rounded-lg bg-destructive/5 p-3">
      <p className="text-xs text-destructive">This cannot be undone.</p>
      <div className="mt-2 flex gap-2">
        <Button variant="destructive" size="sm" onClick={onConfirm} disabled={disabled}>
          Delete
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setArmed(false)}>
          Keep it
        </Button>
      </div>
    </div>
  );
}
