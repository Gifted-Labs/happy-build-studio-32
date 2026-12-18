import { Icon } from "../landing/motion";
import { SectionLabel } from "../landing/reference-layout";
import { ResponsiveImage } from "./responsive-image";
import { SiteLink } from "./site-link";
import type { Project } from "../../lib/content";

/**
 * Upcoming projects as appeals: what each needs and how far it has got.
 *
 * The money figure is what the team has confirmed as received, never the sum of
 * pledges made on the site — a pledge is a promise, and a progress bar that
 * counted promises would tell donors a project was funded before it was.
 */

const cedis = (value: number) => `GH₵${value.toLocaleString("en-GH")}`;

export function SupportProgress({ project, dark = false }: { project: Project; dark?: boolean }) {
  const { goalAmount, raisedAmount, volunteersNeeded, support } = project;
  const muted = dark ? "text-white/65" : "text-on-surface-variant";
  const strong = dark ? "text-white" : "text-navy-900";
  const track = dark ? "bg-white/15" : "bg-surface-muted";

  if (!goalAmount && !volunteersNeeded) return null;

  return (
    <div className="space-y-5">
      {goalAmount ? (
        <div>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className={`font-semibold ${strong}`}>{cedis(raisedAmount)} raised</span>
            <span className={muted}>of {cedis(goalAmount)}</span>
          </div>
          <div
            role="progressbar"
            aria-label="Funds raised"
            aria-valuemin={0}
            aria-valuemax={goalAmount}
            aria-valuenow={Math.min(raisedAmount, goalAmount)}
            className={`mt-2 h-2.5 overflow-hidden rounded-full ${track}`}
          >
            <div
              className="h-full rounded-full bg-brand-mint"
              style={{ width: `${Math.min(100, (raisedAmount / goalAmount) * 100)}%` }}
            />
          </div>
        </div>
      ) : null}
      {volunteersNeeded ? (
        <div>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className={`font-semibold ${strong}`}>
              {support.volunteers} {support.volunteers === 1 ? "volunteer" : "volunteers"} signed up
            </span>
            <span className={muted}>of {volunteersNeeded} needed</span>
          </div>
          <div
            role="progressbar"
            aria-label="Volunteers signed up"
            aria-valuemin={0}
            aria-valuemax={volunteersNeeded}
            aria-valuenow={Math.min(support.volunteers, volunteersNeeded)}
            className={`mt-2 h-2.5 overflow-hidden rounded-full ${track}`}
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{
                width: `${Math.min(100, (support.volunteers / volunteersNeeded) * 100)}%`,
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function UpcomingCard({ project }: { project: Project }) {
  const href = `/projects/${project.slug}`;
  return (
    <article className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="relative">
        <ResponsiveImage
          src={project.heroImage}
          alt={project.gallery[0]?.alt ?? project.shortTitle}
          width={800}
          height={450}
          sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 92vw"
          fit="cover"
          className="aspect-[16/9] w-full object-cover"
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand-mint px-3 py-1 text-xs font-semibold text-ink-900">
          <Icon name="event_upcoming" className="text-[15px]" />
          Upcoming
        </span>
      </div>
      <div className="flex flex-1 flex-col p-7">
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-primary">
          <span className="inline-flex items-center gap-1">
            <Icon name="calendar_month" className="text-[15px]" />
            {project.date}
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="location_on" className="text-[15px]" />
            {project.location}
          </span>
        </p>
        <h3 className="mb-3 mt-3 font-display text-h3 text-navy-900">{project.shortTitle}</h3>
        <p className="font-body-sm text-on-surface-variant">{project.summary}</p>
        <div className="mt-6">
          <SupportProgress project={project} />
        </div>
        <div className="mt-auto flex flex-wrap gap-3 pt-7">
          <SiteLink
            href={`${href}#contribute`}
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Support this project <Icon name="arrow_outward" className="text-[17px]" />
          </SiteLink>
          <SiteLink
            href={href}
            className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-primary"
          >
            Learn more
          </SiteLink>
        </div>
      </div>
    </article>
  );
}

/** Renders nothing when there are no upcoming projects, so pages need no guard. */
export function UpcomingProjects({
  projects,
  eyebrow = "UPCOMING PROJECTS",
  title = "Help us make the next outreach happen",
  intro = "Each of these is still being planned. Give money or items, or sign up to volunteer, and your support goes straight to that project.",
  className = "bg-surface-page",
}: {
  projects: Project[];
  eyebrow?: string;
  title?: string;
  intro?: string;
  className?: string;
}) {
  if (projects.length === 0) return null;

  return (
    <section id="upcoming" className={`scroll-mt-24 py-24 md:py-32 ${className}`}>
      <div className="mx-auto max-w-max-width px-6">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <SectionLabel>{eyebrow}</SectionLabel>
          <h2 className="font-display text-h1 text-navy-900">{title}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-body-lg text-on-surface-variant">{intro}</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <UpcomingCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
