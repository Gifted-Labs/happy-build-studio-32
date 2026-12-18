import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  HeartHandshake,
  Images,
  Inbox as InboxIcon,
  LayoutDashboard,
  MapPin,
  Newspaper,
  Pencil,
  Plus,
  ShieldAlert,
  TriangleAlert,
  Users,
} from "lucide-react";

import { Inbox, KindBadge, SubmissionAvatar } from "../components/admin/inbox";
import { NewsEditor } from "../components/admin/news-editor";
import { ProjectEditor } from "../components/admin/project-editor";
import {
  AdminShell,
  EmptyState,
  Panel,
  PanelHeader,
  StatCard,
  StatusPill,
  TimeAgo,
  type NavItem,
} from "../components/admin/shell";
import { Button } from "../components/ui/button";
import { kindLabel, type SubmissionKind } from "../lib/submissions";
import { loadAdmin, type AdminData } from "../lib/admin";
import { thumbnail, useHydrated } from "../lib/admin-format";
import { isUpcoming, type NewsStory, type Project } from "../lib/content";

/**
 * The foundation's admin area: the submission inbox, and the editor for the
 * content the site reads from D1 — outreaches, their photographs, and news.
 *
 * Deliberately not in the site's page shell: this is an internal tool, it should
 * not look like the public site, and it must never appear in the navigation. It
 * is absent from the prerender list (see src/lib/site-pages.ts), so it is only
 * ever rendered per request, behind Cloudflare Access.
 */
export const Route = createFileRoute("/admin")({
  loader: () => loadAdmin(),
  head: () => ({
    meta: [
      { title: "Admin — Life Story Foundation" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type Section = "overview" | "inbox" | "projects" | "news";

const PRIMARY_BUTTON = "bg-navy-900 font-semibold hover:bg-navy-800";

/** "Good morning" by the reader's own clock. */
function greeting(): string {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

/** A content record as a card: its photograph, where it stands, and the way in. */
function ContentCard({
  image,
  eyebrow,
  title,
  meta,
  published,
  href,
  onEdit,
}: {
  image: string;
  eyebrow?: string;
  title: string;
  meta: Array<{ icon: typeof CalendarDays; text: string }>;
  published: boolean;
  href?: string;
  onEdit: () => void;
}) {
  return (
    <Panel className="group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/70">
      <button
        type="button"
        onClick={onEdit}
        className="relative block overflow-hidden text-left"
        aria-label={`Edit ${title}`}
      >
        {image ? (
          <img
            src={thumbnail(image, 640)}
            alt=""
            loading="lazy"
            className="aspect-[16/10] w-full bg-slate-100 object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid aspect-[16/10] w-full place-items-center bg-slate-100 text-slate-400">
            <Images className="size-6" aria-hidden />
          </div>
        )}
        <StatusPill published={published} className="absolute left-3 top-3 shadow-sm" />
      </button>
      <div className="flex flex-1 flex-col p-5">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            {eyebrow}
          </p>
        ) : null}
        <h3 className="mt-1 font-display text-[17px] font-bold leading-snug text-navy-900">
          {title}
        </h3>
        <ul className="mt-3 space-y-1.5">
          {meta.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 text-[13px] text-slate-500">
              <Icon className="size-3.5 shrink-0 text-slate-400" aria-hidden />
              <span className="truncate">{text}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center gap-2 pt-5">
          <Button size="sm" onClick={onEdit} className={PRIMARY_BUTTON}>
            <Pencil aria-hidden />
            Edit
          </Button>
          {href ? (
            <Button asChild size="sm" variant="ghost" className="text-slate-600">
              <a href={href} target="_blank" rel="noreferrer">
                View on site
                <ArrowUpRight aria-hidden />
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}

function projectCard(project: Project, onEdit: () => void) {
  return (
    <ContentCard
      key={project.slug}
      image={project.heroImage}
      eyebrow={isUpcoming(project) ? `Upcoming · ${project.category}` : project.category}
      title={project.shortTitle}
      meta={[
        { icon: CalendarDays, text: project.date },
        { icon: MapPin, text: project.location },
        isUpcoming(project)
          ? {
              icon: Users,
              text: `${project.support.volunteers} volunteers · ${project.support.pledges} pledges`,
            }
          : {
              icon: Images,
              text: `${project.gallery.length} photograph${project.gallery.length === 1 ? "" : "s"}`,
            },
      ]}
      published={project.published}
      href={project.published ? `/projects/${project.slug}` : undefined}
      onEdit={onEdit}
    />
  );
}

/** The landing view: what arrived, what needs a hand, and what is live. */
function Overview({
  data,
  onGo,
  onOpenSubmission,
  onEditProject,
  onNew,
}: {
  data: AdminData;
  onGo: (section: Section) => void;
  onOpenSubmission: (id: string) => void;
  onEditProject: (project: Project) => void;
  onNew: (what: "project" | "story") => void;
}) {
  const { submissions, counts, projects, news } = data;
  const drafts =
    projects.filter((p) => !p.published).length + news.filter((s) => !s.published).length;
  const recent = submissions.slice(0, 6);
  const failed = submissions.filter((row) => row.email_status === "failed");
  const photographs = projects.reduce((sum, project) => sum + project.gallery.length, 0);
  const kinds = Object.entries(counts.byKind).sort((a, b) => b[1] - a[1]);
  const largest = Math.max(1, ...kinds.map(([, n]) => n));
  const hydrated = useHydrated();

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-navy-900 px-6 py-7 text-white md:px-8">
        <div
          aria-hidden
          className="absolute -right-16 -top-24 size-72 rounded-full bg-brand-mint/10 blur-2xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-28 right-40 size-64 rounded-full bg-sky-400/10 blur-2xl"
        />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[13px] font-medium text-brand-mint">
              {hydrated
                ? new Date().toLocaleDateString(undefined, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })
                : "\u00a0"}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold md:text-[28px]">
              {hydrated ? greeting() : "Welcome back"}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/65">
              {counts.failed > 0
                ? `${counts.failed} ${counts.failed === 1 ? "enquiry is" : "enquiries are"} waiting for a direct reply. Everything else is up to date.`
                : "Every enquiry reached the team by email. Here is where the site stands."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => onNew("project")}
              className="bg-brand-mint font-semibold text-navy-900 hover:bg-brand-mint/90"
            >
              <Plus aria-hidden />
              New outreach
            </Button>
            <Button
              variant="outline"
              onClick={() => onNew("story")}
              className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
            >
              <Plus aria-hidden />
              New story
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Enquiries received"
          value={counts.total}
          hint="Across every form on the site"
          icon={InboxIcon}
          tone="blue"
          onClick={() => onGo("inbox")}
        />
        <StatCard
          label="Outreaches"
          value={projects.length}
          hint={`${projects.filter((p) => p.published).length} published · ${photographs} photographs`}
          icon={HeartHandshake}
          tone="mint"
          onClick={() => onGo("projects")}
        />
        <StatCard
          label="News stories"
          value={news.length}
          hint={`${news.filter((s) => s.published).length} published`}
          icon={Newspaper}
          tone="violet"
          onClick={() => onGo("news")}
        />
        <StatCard
          label="Awaiting a reply"
          value={counts.failed}
          hint={counts.failed > 0 ? "The team was not emailed" : "All notifications delivered"}
          icon={TriangleAlert}
          tone={counts.failed > 0 ? "warning" : "quiet"}
          onClick={() => onGo("inbox")}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel className="self-start xl:col-span-2">
          <PanelHeader
            title="Latest enquiries"
            description="The most recent messages from the site's forms."
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onGo("inbox")}
                className="text-primary"
              >
                Open inbox
                <ArrowRight aria-hidden />
              </Button>
            }
          />
          {recent.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-slate-500">
              Nothing has come in yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => onOpenSubmission(row.id)}
                    className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 md:px-6"
                  >
                    <SubmissionAvatar row={row} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-800">
                        {row.name ?? row.email}
                      </span>
                      <span className="block truncate text-[13px] text-slate-500">
                        {row.subject ?? row.message ?? kindLabel(row.kind)}
                      </span>
                    </span>
                    <span className="hidden sm:block">
                      <KindBadge kind={row.kind} />
                    </span>
                    {row.email_status === "failed" ? (
                      <TriangleAlert
                        className="size-4 shrink-0 text-amber-500"
                        aria-label="The team was not emailed"
                      />
                    ) : null}
                    <TimeAgo
                      value={row.created_at}
                      className="w-20 shrink-0 text-right text-xs tabular-nums text-slate-400"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-6">
          {failed.length > 0 ? (
            <Panel className="border-amber-200/80">
              <PanelHeader
                title="Needs attention"
                description="Saved, but the team was not alerted. Reply directly."
              />
              <ul className="divide-y divide-slate-100">
                {failed.slice(0, 4).map((row) => (
                  <li key={row.id}>
                    <button
                      type="button"
                      onClick={() => onOpenSubmission(row.id)}
                      className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-amber-50/50"
                    >
                      <span className="size-2 shrink-0 rounded-full bg-amber-500" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-800">
                          {row.name ?? row.email}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {kindLabel(row.kind)} · <TimeAgo value={row.created_at} />
                        </span>
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-slate-300" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          <Panel>
            <PanelHeader title="Where enquiries come from" />
            <ul className="space-y-4 p-5 md:px-6">
              {kinds.length === 0 ? (
                <li className="text-sm text-slate-500">No enquiries yet.</li>
              ) : (
                kinds.map(([kind, n]) => (
                  <li key={kind}>
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-slate-700">
                        {kindLabel(kind as SubmissionKind)}
                      </span>
                      <span className="tabular-nums text-slate-500">{n}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(n / largest) * 100}%` }}
                      />
                    </div>
                  </li>
                ))
              )}
            </ul>
            {drafts > 0 ? (
              <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500 md:px-6">
                {drafts} unpublished {drafts === 1 ? "draft is" : "drafts are"} waiting — drafts
                stay off the site until published.
              </p>
            ) : null}
          </Panel>
        </div>
      </div>

      {projects.length > 0 ? (
        <div>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-navy-900">Outreaches</h2>
              <p className="text-[13px] text-slate-500">What visitors see on /projects.</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onGo("projects")}
              className="text-primary"
            >
              Manage all
              <ArrowRight aria-hidden />
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {projects
              .slice(0, 4)
              .map((project) => projectCard(project, () => onEditProject(project)))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function AdminPage() {
  const result = Route.useLoaderData();
  const [section, setSection] = useState<Section>("overview");
  /** The record being edited, or "new" for a blank one; null while listing. */
  const [editingProject, setEditingProject] = useState<Project | "new" | null>(null);
  const [editingStory, setEditingStory] = useState<NewsStory | "new" | null>(null);
  /** An enquiry chosen from the overview, opened when the inbox mounts. */
  const [openSubmission, setOpenSubmission] = useState<string | undefined>();

  if (!result.ok) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f7fa] p-6 font-body">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-center shadow-xl shadow-slate-200/60">
          <div className="bg-navy-900 px-8 py-8">
            <img
              src="/life-story-bird-white.png"
              alt=""
              width="895"
              height="990"
              className="mx-auto h-12 w-auto"
            />
            <p className="mt-3 font-display text-lg font-bold text-white">Life Story admin</p>
          </div>
          <div className="p-8">
            <span className="mx-auto grid size-11 place-items-center rounded-full bg-red-50">
              <ShieldAlert className="size-5 text-destructive" aria-hidden />
            </span>
            <h1 className="mt-4 font-display text-lg font-bold text-navy-900">{result.error}</h1>
            <p className="mt-2 text-sm text-slate-500">
              This page is restricted to administrators signed in through Cloudflare Access.
            </p>
            <a
              href="/"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Go to the website
              <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </div>
      </main>
    );
  }

  const data = result.data;
  const { email, submissions, counts, projects, news } = data;

  const nav: Array<NavItem<Section>> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Workspace" },
    {
      id: "inbox",
      label: "Inbox",
      icon: InboxIcon,
      group: "Workspace",
      count: counts.failed > 0 ? counts.failed : counts.total,
      alert: counts.failed > 0,
    },
    {
      id: "projects",
      label: "Outreaches",
      icon: HeartHandshake,
      group: "Content",
      count: projects.length,
    },
    { id: "news", label: "News", icon: Newspaper, group: "Content", count: news.length },
  ];

  /** Leaving a section closes whatever it had open, so returning starts clean. */
  const go = (next: Section) => {
    setEditingProject(null);
    setEditingStory(null);
    setOpenSubmission(undefined);
    setSection(next);
  };

  const editing = Boolean(editingProject || editingStory);

  const HEADINGS: Record<Section, { title: string; description: string }> = {
    overview: {
      title: "Overview",
      description: "What has come in, and what is live on the site.",
    },
    inbox: {
      title: "Inbox",
      description: "Contact, donation, newsletter and volunteer enquiries.",
    },
    projects: {
      title: "Outreaches",
      description: "Changes go live as soon as they are saved and published.",
    },
    news: {
      title: "News",
      description: "Short updates for the news page.",
    },
  };

  const actions =
    !editing && section === "projects" ? (
      <Button onClick={() => setEditingProject("new")} className={PRIMARY_BUTTON}>
        <Plus aria-hidden />
        <span className="hidden sm:inline">New outreach</span>
        <span className="sm:hidden">New</span>
      </Button>
    ) : !editing && section === "news" ? (
      <Button onClick={() => setEditingStory("new")} className={PRIMARY_BUTTON}>
        <Plus aria-hidden />
        <span className="hidden sm:inline">New story</span>
        <span className="sm:hidden">New</span>
      </Button>
    ) : null;

  return (
    <AdminShell
      nav={nav}
      current={section}
      onNavigate={go}
      email={email}
      title={HEADINGS[section].title}
      description={editing ? undefined : HEADINGS[section].description}
      actions={actions}
    >
      {section === "overview" ? (
        <Overview
          data={data}
          onGo={go}
          onOpenSubmission={(id) => {
            go("inbox");
            setOpenSubmission(id);
          }}
          onEditProject={(project) => {
            go("projects");
            setEditingProject(project);
          }}
          onNew={(what) => {
            if (what === "project") {
              go("projects");
              setEditingProject("new");
            } else {
              go("news");
              setEditingStory("new");
            }
          }}
        />
      ) : null}

      {section === "inbox" ? (
        <Inbox
          // Remount when a different enquiry is chosen from the overview.
          key={openSubmission ?? "inbox"}
          rows={submissions}
          counts={counts}
          initialId={openSubmission}
          projectTitles={Object.fromEntries(projects.map((p) => [p.slug, p.shortTitle]))}
        />
      ) : null}

      {section === "projects" ? (
        editingProject ? (
          <ProjectEditor
            project={editingProject === "new" ? null : editingProject}
            onClose={() => setEditingProject(null)}
          />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={HeartHandshake}
            title="No outreaches yet"
            body="Each outreach becomes a card on /projects and a page of its own."
            action={
              <Button onClick={() => setEditingProject("new")} className={PRIMARY_BUTTON}>
                <Plus aria-hidden />
                New outreach
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => projectCard(project, () => setEditingProject(project)))}
          </div>
        )
      ) : null}

      {section === "news" ? (
        editingStory ? (
          <NewsEditor
            story={editingStory === "new" ? null : editingStory}
            onClose={() => setEditingStory(null)}
          />
        ) : news.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="No stories yet"
            body="Short updates for /news. Longer accounts belong on an outreach page."
            action={
              <Button onClick={() => setEditingStory("new")} className={PRIMARY_BUTTON}>
                <Plus aria-hidden />
                New story
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {news.map((story) => (
              <ContentCard
                key={story.id}
                image={story.image}
                title={story.title}
                meta={[{ icon: CalendarDays, text: story.date }]}
                published={story.published}
                href={story.published ? `/news#${story.id}` : undefined}
                onEdit={() => setEditingStory(story)}
              />
            ))}
          </div>
        )
      ) : null}
    </AdminShell>
  );
}
