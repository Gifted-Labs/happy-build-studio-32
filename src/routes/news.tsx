import { createFileRoute } from "@tanstack/react-router";
import { ActionBand, PageShell, SplitFeature } from "../components/site/page-shell";
import { ResponsiveImage } from "../components/site/responsive-image";
import { SiteLink } from "../components/site/site-link";
import { ActionLink, SectionLabel } from "../components/landing/reference-layout";
import { Icon } from "../components/landing/motion";
import { loadNews, loadProjects } from "../lib/content";

export const Route = createFileRoute("/news")({
  // Read per request, so a story or outreach published in /admin appears without a deploy.
  loader: async () => {
    const [news, projects] = await Promise.all([loadNews(), loadProjects()]);
    return { news, projects };
  },
  component: NewsPage,
});

type Story = {
  id: string;
  date: string;
  sortDate: string;
  title: string;
  body: string;
  image: string;
  href: string | null;
};

/**
 * Only what the foundation has actually done: every published outreach, plus any
 * story published in /admin. Nothing here is written into the page, so the news
 * cannot claim more than the records do.
 */
function NewsPage() {
  const { news, projects } = Route.useLoaderData();

  const stories: Story[] = [
    ...projects.map((project) => ({
      id: project.slug,
      date: project.date,
      sortDate: project.sortDate,
      title: project.title,
      body: project.summary,
      image: project.heroImage,
      href: `/projects/${project.slug}`,
    })),
    ...news.map((story) => ({
      id: story.id,
      date: story.date,
      sortDate: story.sortDate,
      title: story.title,
      body: story.body,
      image: story.image,
      href: story.link,
    })),
  ].sort((a, b) => b.sortDate.localeCompare(a.sortDate));

  const latest = projects[0];

  return (
    <PageShell
      eyebrow="NEWS AND STORIES"
      title="What we have been doing"
      intro="Every outreach the Life Story Foundation has carried out, newest first, and recorded as it actually happened."
      image="news-hero"
      // The faces sit in the upper third of this portrait photograph.
      imagePosition="object-[center_28%]"
    >
      <section className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-max-width px-6">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionLabel>LATEST UPDATES</SectionLabel>
              <h2 className="max-w-xl font-display text-h1 text-navy-900">
                Stories from our outreaches
              </h2>
            </div>
            <div className="max-w-xl lg:justify-self-end">
              <p className="text-body text-on-surface-variant">
                Each story links to the full outreach, with the photographs taken on the day.
              </p>
              <div className="mt-6">
                <ActionLink href="/projects">View All Projects</ActionLink>
              </div>
            </div>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {stories.map((story) => (
              <article
                id={story.id}
                key={story.id}
                className="group relative aspect-[4/5] scroll-mt-24 overflow-hidden rounded-lg"
              >
                <ResponsiveImage
                  src={story.image}
                  alt=""
                  width={800}
                  height={1000}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  fit="cover"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="flex items-center gap-2 text-sm text-white/75">
                    <Icon name="calendar_month" className="text-[17px]" /> {story.date}
                  </p>
                  <h3 className="mt-4 font-display text-xl">{story.title}</h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-white/70">{story.body}</p>
                  {story.href ? (
                    <SiteLink
                      href={story.href}
                      className="mt-5 flex items-center justify-between border-t border-white/25 pt-4 text-sm font-semibold"
                    >
                      Read story <Icon name="arrow_outward" />
                    </SiteLink>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      {latest ? (
        <SplitFeature
          eyebrow="LATEST OUTREACH"
          title={latest.title}
          body={latest.summary}
          image={latest.secondaryImage || latest.heroImage}
          imageAlt=""
          actionLabel="Read the Full Story"
          actionHref={`/projects/${latest.slug}`}
        />
      ) : null}
      <ActionBand
        title="Help write the next story"
        body="Every outreach on this page was made possible by people who chose to give or take part."
        actionLabel="Get Involved"
        actionHref="/get-involved"
      />
    </PageShell>
  );
}
