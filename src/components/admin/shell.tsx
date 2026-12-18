import { useState, type ReactNode } from "react";
import { ExternalLink, LogOut, Menu, X, type LucideIcon } from "lucide-react";

import { initials, relativeTime, useHydrated } from "../../lib/admin-format";
import { cn } from "../../lib/utils";

/**
 * The frame every admin screen sits in, and the small pieces every screen shares.
 *
 * The admin area is the one part of this project a person uses for an hour at a
 * time rather than reading once, so it is built like a tool: a fixed nav that
 * never moves, a header that says where you are, and one content column.
 *
 * It wears the foundation's brand — the navy, the mint, the dove — so it is
 * recognisably theirs, but its surfaces are plainer than the public site's: an
 * editor should never mistake this page for the page it is editing.
 */

export type NavItem<T extends string> = {
  id: T;
  label: string;
  icon: LucideIcon;
  /** The heading the item is listed under in the sidebar. */
  group: string;
  /** Shown as a pill beside the label. Omitted when there is nothing to count. */
  count?: number;
  /** Draws the count in the warning colour, for things waiting on someone. */
  alert?: boolean;
};

/** Access signs a person out through this path on the application's own domain. */
const SIGN_OUT = "/cdn-cgi/access/logout";

/** The card every admin panel is built on. */
export function Panel({
  className,
  children,
  id,
}: {
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

/** A panel's title row, with an optional action on the right. */
export function PanelHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 md:px-6">
      <div className="min-w-0">
        <h2 className="font-display text-[15px] font-bold text-navy-900">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-[13px] leading-relaxed text-slate-500">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Avatar({
  name,
  email,
  className,
}: {
  name: string | null;
  email: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600",
        className,
      )}
    >
      {initials(name, email)}
    </span>
  );
}

/** How long ago something happened, rendered once the reader's clock is known. */
export function TimeAgo({ value, className }: { value: string; className?: string }) {
  const hydrated = useHydrated();
  return (
    <time dateTime={value} className={className}>
      {hydrated ? relativeTime(value) : "\u00a0"}
    </time>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-5 pb-6 pt-6">
      <img
        src="/life-story-bird-white.png"
        alt=""
        width="895"
        height="990"
        className="h-9 w-auto shrink-0"
      />
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-display text-[15px] font-bold text-white">
          Life Story
        </span>
        <span className="block truncate text-[11px] font-medium uppercase tracking-[0.14em] text-brand-mint/80">
          Admin console
        </span>
      </span>
    </div>
  );
}

function NavList<T extends string>({
  nav,
  current,
  onNavigate,
}: {
  nav: Array<NavItem<T>>;
  current: T;
  onNavigate: (id: T) => void;
}) {
  const groups = [...new Set(nav.map((item) => item.group))];

  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3" aria-label="Admin sections">
      {groups.map((group) => (
        <div key={group}>
          <p className="px-3 pb-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/35">
            {group}
          </p>
          <div className="space-y-0.5">
            {nav
              .filter((item) => item.group === group)
              .map(({ id, label, icon: Icon, count, alert }) => {
                const active = id === current;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onNavigate(id)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-white/[0.09] text-white"
                        : "text-white/65 hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-brand-mint transition-opacity",
                        active ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <Icon
                      className={cn(
                        "size-[18px] shrink-0",
                        active ? "text-brand-mint" : "text-white/50 group-hover:text-white/80",
                      )}
                      aria-hidden
                    />
                    <span className="flex-1 text-left">{label}</span>
                    {typeof count === "number" ? (
                      <span
                        className={cn(
                          "min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold tabular-nums",
                          alert
                            ? "bg-amber-400 text-navy-900"
                            : active
                              ? "bg-white/15 text-white"
                              : "bg-white/[0.07] text-white/60",
                        )}
                      >
                        {count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function SidebarFooter({ email }: { email: string }) {
  return (
    <div className="space-y-3 p-3">
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/65 transition-colors hover:bg-white/[0.05] hover:text-white"
      >
        <ExternalLink className="size-[18px] text-white/50" aria-hidden />
        View live site
      </a>
      <div className="flex items-center gap-3 rounded-xl bg-white/[0.06] p-3">
        <Avatar name={null} email={email} className="size-8 bg-brand-mint text-navy-900" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-white/45">Signed in as</p>
          <p className="truncate text-[13px] font-medium text-white" title={email}>
            {email}
          </p>
        </div>
        <a
          href={SIGN_OUT}
          title="Sign out"
          aria-label="Sign out"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-white/55 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="size-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}

export function AdminShell<T extends string>({
  nav,
  current,
  onNavigate,
  email,
  title,
  description,
  actions,
  children,
}: {
  nav: Array<NavItem<T>>;
  current: T;
  onNavigate: (id: T) => void;
  email: string;
  title: string;
  description?: string;
  /** Primary action for the section, e.g. "New outreach". */
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (id: T) => {
    onNavigate(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900">
      <Brand />
      <NavList nav={nav} current={current} onNavigate={go} />
      <SidebarFooter email={email} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f7fa] font-body text-slate-800 antialiased">
      {/* Desktop rail. Fixed so a long inbox scrolls under it rather than past it. */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] lg:block">{sidebar}</aside>

      {/* Mobile drawer. A plain overlay rather than a dialog component: there is
          nothing beneath it to trap focus away from, and it must open instantly. */}
      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-navy-900/50 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="absolute right-3 top-6 z-10 grid size-9 place-items-center rounded-lg text-white/70 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
            {sidebar}
          </div>
        </div>
      ) : null}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex min-h-[72px] max-w-[1240px] items-center gap-3 px-4 py-3 md:px-8">
            <button
              type="button"
              className="grid size-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-xl font-bold tracking-tight text-navy-900">
                {title}
              </h1>
              {description ? (
                <p className="hidden truncate text-[13px] text-slate-500 sm:block">{description}</p>
              ) : null}
            </div>
            {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
          </div>
        </header>

        <main className="mx-auto max-w-[1240px] px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}

const STAT_TONES = {
  blue: "bg-sky-50 text-sky-700 ring-sky-100",
  mint: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  violet: "bg-violet-50 text-violet-700 ring-violet-100",
  warning: "bg-amber-50 text-amber-700 ring-amber-100",
  quiet: "bg-slate-50 text-slate-500 ring-slate-100",
} as const;

/** A single figure with its label — the row of them across the top of the overview. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
  onClick,
}: {
  label: string;
  value: number | string;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof STAT_TONES;
  onClick?: () => void;
}) {
  const body = (
    <>
      <span
        className={cn(
          "grid size-10 place-items-center rounded-xl ring-1 ring-inset",
          STAT_TONES[tone],
        )}
      >
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <p className="mt-4 text-[13px] font-medium text-slate-500">{label}</p>
      <p className="mt-1 font-display text-[28px] font-bold leading-none tabular-nums text-navy-900">
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs text-slate-500">{hint}</p> : null}
    </>
  );

  const className =
    "block w-full rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)]";

  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={cn(className, "transition hover:-translate-y-0.5 hover:shadow-md")}
    >
      {body}
    </button>
  ) : (
    <div className={className}>{body}</div>
  );
}

/** Shown where a list would be, when the list is empty. */
export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100">
        <Icon className="size-5 text-slate-400" aria-hidden />
      </span>
      <p className="mt-4 font-display text-[15px] font-bold text-navy-900">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/** Published / Draft, the one piece of state that matters on every content record. */
export function StatusPill({ published, className }: { published: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        published
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200/70"
          : "bg-amber-50 text-amber-700 ring-amber-200/70",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full", published ? "bg-emerald-500" : "bg-amber-500")}
      />
      {published ? "Published" : "Draft"}
    </span>
  );
}
