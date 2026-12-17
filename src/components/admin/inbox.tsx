import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  Copy,
  Inbox as InboxIcon,
  Mail,
  Search,
  TriangleAlert,
} from "lucide-react";

import { submissionDetails, type SubmissionRow } from "../../lib/admin";
import {
  formatWhen,
  INTEREST_LABELS,
  kindLabel,
  type Interest,
  type SubmissionKind,
} from "../../lib/submissions";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Avatar, EmptyState, Panel, TimeAgo } from "./shell";

/**
 * The submission inbox: contact, donation, newsletter and volunteer forms.
 *
 * Laid out like a mail client — a list to scan on the left, the open enquiry on
 * the right — because reading one enquiry after another is the whole job. It
 * also flags when the notification email failed, since that is when nobody was
 * told a message came in.
 */

const KINDS: SubmissionKind[] = ["contact", "donation-enquiry", "newsletter", "volunteer"];

/** Short names for the filter tabs; the full label appears on each enquiry. */
const KIND_SHORT: Record<SubmissionKind, string> = {
  contact: "Contact",
  "donation-enquiry": "Donations",
  newsletter: "Newsletter",
  volunteer: "Volunteers",
};

/** The colour a kind is shown in, so the list can be scanned without reading. */
const KIND_TONE: Record<SubmissionKind, { badge: string; avatar: string }> = {
  contact: { badge: "bg-sky-50 text-sky-700 ring-sky-200/70", avatar: "bg-sky-100 text-sky-700" },
  "donation-enquiry": {
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    avatar: "bg-emerald-100 text-emerald-700",
  },
  newsletter: {
    badge: "bg-violet-50 text-violet-700 ring-violet-200/70",
    avatar: "bg-violet-100 text-violet-700",
  },
  volunteer: {
    badge: "bg-amber-50 text-amber-800 ring-amber-200/70",
    avatar: "bg-amber-100 text-amber-800",
  },
};

export function KindBadge({ kind }: { kind: SubmissionKind }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
        KIND_TONE[kind]?.badge ?? "bg-slate-50 text-slate-600 ring-slate-200",
      )}
    >
      {kindLabel(kind)}
    </span>
  );
}

export function SubmissionAvatar({ row, className }: { row: SubmissionRow; className?: string }) {
  return (
    <Avatar
      name={row.name}
      email={row.email}
      className={cn(KIND_TONE[row.kind]?.avatar, className)}
    />
  );
}

/** The line under the sender: the subject, else the start of the message. */
function preview(row: SubmissionRow): string {
  if (row.subject) return row.subject;
  if (row.message) return row.message.replace(/\s+/g, " ");
  if (row.kind === "newsletter") return "Signed up for the newsletter";
  if (row.amount) return `Pledge of GH₵${row.amount}`;
  const items = submissionDetails(row).find(([label]) => label === "Items offered");
  if (items) return `Items: ${items[1]}`;
  return "No message";
}

function ListItem({
  row,
  selected,
  onSelect,
}: {
  row: SubmissionRow;
  selected: boolean;
  onSelect: () => void;
}) {
  const failed = row.email_status === "failed";
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "relative flex w-full gap-3 px-4 py-3.5 text-left transition-colors",
          selected ? "bg-primary/[0.06]" : "hover:bg-slate-50",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-0 left-0 w-[3px] bg-primary transition-opacity",
            selected ? "opacity-100" : "opacity-0",
          )}
        />
        <SubmissionAvatar row={row} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
              {row.name ?? row.email}
            </span>
            <TimeAgo
              value={row.created_at}
              className="shrink-0 text-[11px] tabular-nums text-slate-400"
            />
          </span>
          <span className="mt-0.5 block truncate text-[13px] text-slate-500">{preview(row)}</span>
          <span className="mt-1.5 flex items-center gap-1.5">
            <KindBadge kind={row.kind} />
            {failed ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-destructive ring-1 ring-inset ring-red-200/70">
                <TriangleAlert className="size-3" aria-hidden />
                Not emailed
              </span>
            ) : null}
          </span>
        </span>
      </button>
    </li>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="border-slate-200 bg-white"
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        });
      }}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {copied ? "Copied" : "Copy address"}
    </Button>
  );
}

function Detail({
  row,
  projectTitle,
  onBack,
}: {
  row: SubmissionRow;
  projectTitle?: string;
  onBack: () => void;
}) {
  const failed = row.email_status === "failed";
  const facts = [
    ["Received", formatWhen(row.created_at)],
    row.project_slug ? ["For project", projectTitle ?? row.project_slug] : null,
    row.phone ? ["Phone", row.phone] : null,
    row.amount ? ["Pledged amount", `GH₵${row.amount}`] : null,
    row.interest
      ? ["Interested in", INTEREST_LABELS[row.interest as Interest] ?? row.interest]
      : null,
    ...submissionDetails(row),
    ["Country", row.country ?? "—"],
    ["Reference", row.id],
    [
      "Team notified",
      failed ? "No — email failed" : row.email_status === "sent" ? "Yes" : row.email_status,
    ],
  ].filter(Boolean) as Array<[string, string]>;

  return (
    <article className="flex h-full flex-col">
      <div className="border-b border-slate-100 p-5 md:p-6">
        <button
          type="button"
          onClick={onBack}
          className="-ml-1 mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-slate-500 hover:text-navy-900 lg:hidden"
        >
          <ChevronLeft className="size-4" aria-hidden />
          All submissions
        </button>
        <div className="flex items-start gap-4">
          <SubmissionAvatar row={row} className="size-12 text-sm" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg font-bold text-navy-900">
              {row.name ?? row.email}
            </h2>
            <a
              href={`mailto:${row.email}`}
              className="block truncate text-sm text-primary hover:underline"
            >
              {row.email}
            </a>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <KindBadge kind={row.kind} />
              <span className="text-xs text-slate-400">{formatWhen(row.created_at)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-5 md:p-6">
        {failed ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
            <div>
              <p className="font-semibold text-amber-900">The team was not notified by email</p>
              <p className="mt-0.5 text-amber-800/80">
                This enquiry was saved, but the alert to the team did not send. Reply directly so it
                is not missed.
              </p>
              {row.email_error ? (
                <p className="mt-2 font-mono text-[11px] text-amber-800/70">{row.email_error}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        <div>
          {row.subject ? (
            <p className="font-display text-base font-bold text-navy-900">{row.subject}</p>
          ) : null}
          {row.message ? (
            <p className="mt-2 whitespace-pre-wrap text-[15px] leading-7 text-slate-700">
              {row.message}
            </p>
          ) : (
            <p className="mt-1 text-sm italic text-slate-400">No message was included.</p>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
          {facts.map(([label, value]) => (
            <div key={label} className="bg-white p-3.5">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                {label}
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-slate-700">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 p-4 md:px-6">
        <Button asChild className="bg-navy-900 hover:bg-navy-800">
          <a
            href={`mailto:${row.email}?subject=${encodeURIComponent(
              row.subject ? `Re: ${row.subject}` : "Your message to Life Story Foundation",
            )}`}
          >
            <Mail aria-hidden />
            Reply by email
          </a>
        </Button>
        <CopyButton value={row.email} />
      </div>
    </article>
  );
}

export function Inbox({
  rows,
  counts,
  initialId,
  projectTitles = {},
}: {
  rows: SubmissionRow[];
  counts: { total: number; failed: number; byKind: Record<string, number> };
  /** An enquiry to open straight away, chosen from the overview. */
  initialId?: string;
  /** Slug → title, so a contribution names the project it is for. */
  projectTitles?: Record<string, string>;
}) {
  const [filter, setFilter] = useState<SubmissionKind | "all" | "failed">("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | undefined>(initialId ?? rows[0]?.id);
  // Phones show one pane at a time; this is which.
  const [reading, setReading] = useState(Boolean(initialId));

  /**
   * Search covers every field an enquiry is remembered by — someone looking for
   * a message recalls the sender or a phrase in it, not its reference.
   */
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter === "failed" && row.email_status !== "failed") return false;
      if (filter !== "all" && filter !== "failed" && row.kind !== filter) return false;
      if (!needle) return true;
      return [
        row.name,
        row.email,
        row.subject,
        row.message,
        row.interest,
        row.phone,
        row.details,
        row.project_slug && (projectTitles[row.project_slug] ?? row.project_slug),
      ]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(needle));
    });
  }, [rows, filter, query, projectTitles]);

  // Keep something open on wide screens when the filter hides the open row.
  useEffect(() => {
    if (!visible.some((row) => row.id === selectedId)) setSelectedId(visible[0]?.id);
  }, [visible, selectedId]);

  const selected = visible.find((row) => row.id === selectedId);

  const tabs: Array<{ value: typeof filter; label: string; count: number; warn?: boolean }> = [
    { value: "all", label: "All", count: counts.total },
    ...KINDS.map((kind) => ({
      value: kind,
      label: KIND_SHORT[kind],
      count: counts.byKind[kind] ?? 0,
    })),
    ...(counts.failed > 0
      ? [{ value: "failed" as const, label: "Not emailed", count: counts.failed, warn: true }]
      : []),
  ];

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={InboxIcon}
        title="No submissions yet"
        body="Enquiries from the contact, donation, newsletter and volunteer forms arrive here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div
          role="tablist"
          aria-label="Filter submissions"
          className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 md:pb-0"
        >
          {tabs.map(({ value, label, count, warn }) => {
            const active = filter === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(value)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-navy-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-slate-900",
                )}
              >
                {label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
                    active
                      ? "bg-white/15 text-white"
                      : warn
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-200/70 text-slate-500",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative md:ml-auto md:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email, message…"
            aria-label="Search submissions"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
          />
        </div>
      </div>

      <Panel className="overflow-hidden">
        <div className="grid grid-cols-1 lg:h-[calc(100svh-15rem)] lg:min-h-[520px] lg:grid-cols-[minmax(300px,380px)_1fr]">
          <div
            className={cn(
              "min-h-0 flex-col border-slate-100 lg:flex lg:border-r",
              reading ? "hidden" : "flex",
            )}
          >
            <p className="border-b border-slate-100 px-4 py-2.5 text-[11px] font-medium text-slate-400">
              {visible.length === rows.length
                ? `${rows.length} ${rows.length === 1 ? "enquiry" : "enquiries"}`
                : `${visible.length} of ${rows.length} enquiries`}
            </p>
            {visible.length === 0 ? (
              <div className="grid flex-1 place-items-center p-8 text-center">
                <div>
                  <p className="text-sm font-semibold text-slate-700">Nothing matches</p>
                  <p className="mt-1 text-[13px] text-slate-500">Try another search or filter.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      setQuery("");
                      setFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto">
                {visible.map((row) => (
                  <ListItem
                    key={row.id}
                    row={row}
                    selected={row.id === selected?.id}
                    onSelect={() => {
                      setSelectedId(row.id);
                      setReading(true);
                    }}
                  />
                ))}
              </ul>
            )}
          </div>

          <div className={cn("min-h-0 lg:block", reading ? "block" : "hidden")}>
            {selected ? (
              <Detail
                row={selected}
                projectTitle={
                  selected.project_slug ? projectTitles[selected.project_slug] : undefined
                }
                onBack={() => setReading(false)}
              />
            ) : (
              <div className="grid h-full place-items-center p-10 text-center text-sm text-slate-400">
                Select an enquiry to read it.
              </div>
            )}
          </div>
        </div>
      </Panel>
    </div>
  );
}
