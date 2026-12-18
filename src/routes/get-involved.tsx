import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { HelpForm, type HelpMode } from "../components/forms/help-forms";
import { Icon } from "../components/landing/motion";
import { SectionLabel } from "../components/landing/reference-layout";
import {
  ActionBand,
  PageShell,
  SplitFeature,
  StatsBand,
  siteImages,
} from "../components/site/page-shell";
import { UpcomingProjects } from "../components/site/upcoming-projects";
import { isUpcoming, loadProjects } from "../lib/content";

export const Route = createFileRoute("/get-involved")({
  // Read per request, so an upcoming project published in /admin is listed here.
  loader: () => loadProjects(),
  component: GetInvolvedPage,
});

type Way = { id: string; mode: HelpMode; icon: string; title: string; body: string };

/**
 * The four ways to help. `id` is the anchor other pages link to
 * (/get-involved#partner); "fundraise" and "workshops" are kept as anchors
 * because the home page footer already links to them.
 */
const WAYS: Way[] = [
  {
    id: "volunteer",
    mode: "volunteer",
    icon: "volunteer_activism",
    title: "Volunteer",
    body: "Give your time at outreaches, or help with photography, logistics and administration.",
  },
  {
    id: "partner",
    mode: "partner",
    icon: "handshake",
    title: "Partner",
    body: "For organisations and foundations: fund a project, donate equipment, or co-host an outreach.",
  },
  {
    id: "fundraise",
    mode: "donate",
    icon: "redeem",
    title: "Donate Cash or Items",
    body: "Give money by bank transfer or Mobile Money, or donate books, food, clothing and supplies.",
  },
  {
    id: "workshops",
    mode: "workshop",
    icon: "co_present",
    title: "Join a Workshop",
    body: "Learn from community leaders and gain practical skills in sustainable development work.",
  },
];

function GetInvolvedPage() {
  const projects = Route.useLoaderData();
  // Soonest first: the next project to happen is the one most in need of help.
  const upcoming = projects.filter(isUpcoming).sort((a, b) => a.sortDate.localeCompare(b.sortDate));

  return (
    <PageShell
      eyebrow="GET INVOLVED"
      title="Choose how you want to make a difference"
      intro="Give time, expertise, funding, or a platform. We will help connect your contribution to a clear community need."
      image={siteImages.community}
    >
      <WaysToHelp />
      <UpcomingProjects projects={upcoming} className="bg-white" />
      <SplitFeature
        eyebrow="START A CONVERSATION"
        title="We will help you find the right fit"
        body="Tell us what you care about, what experience you bring, and how much time you can offer. Our team will match you with a current need and explain the next steps clearly."
        image={siteImages.health}
        imageAlt="People discussing a community program"
        actionLabel="Contact Our Team"
        actionHref="/contact"
      />
      <StatsBand
        eyebrow="VOLUNTEER IMPACT"
        title="Shared effort creates stronger programs"
        intro="Volunteers and partners expand our skills, reach, and ability to respond to practical community priorities."
        items={[
          { icon: "volunteer_activism", value: "2019", label: "Serving since" },
          { icon: "school", value: "200+", label: "Pupils given materials" },
          { icon: "restaurant", value: "100+", label: "Plates served at Krofrom" },
        ]}
      />
      <ActionBand
        title="Prefer to support from anywhere?"
        body="A donation helps fund materials, transport, local staff, and essential project delivery."
        actionLabel="Make a Donation"
        actionHref="/donate"
      />
    </PageShell>
  );
}

/**
 * The cards choose which form sits beneath them. Picking one swaps the form and
 * brings it into view; arriving with a card's anchor in the address opens that
 * card's form straight away.
 */
function WaysToHelp() {
  const [mode, setMode] = useState<HelpMode>("volunteer");
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const way = WAYS.find((item) => `#${item.id}` === window.location.hash);
      if (!way) return;
      setMode(way.mode);
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  function choose(way: Way) {
    setMode(way.mode);
    // replaceState rather than setting the hash: the hashchange listener would
    // otherwise scroll a second time, and Back should leave the page, not undo a card.
    window.history.replaceState(null, "", `#${way.id}`);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="bg-surface-page py-24 md:py-32">
      <div className="mx-auto max-w-max-width px-6">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <SectionLabel>WAYS TO HELP</SectionLabel>
          <h2 className="font-display text-h1 text-navy-900">
            There is more than one way to contribute
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-body-lg text-on-surface-variant">
            Choose one to get started.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {WAYS.map((way) => {
            const active = way.mode === mode;
            return (
              <button
                key={way.id}
                id={way.id}
                type="button"
                aria-pressed={active}
                aria-controls="help-form"
                onClick={() => choose(way)}
                className={`group flex min-h-[260px] scroll-mt-24 flex-col rounded-lg p-7 text-left transition-all ${
                  active
                    ? "bg-navy-900 text-white shadow-xl"
                    : "bg-white text-navy-900 shadow-sm hover:-translate-y-1 hover:shadow-lg"
                }`}
              >
                <span
                  className={`mb-8 grid h-12 w-12 place-items-center rounded-full ${
                    active ? "bg-brand-mint text-ink-900" : "bg-primary text-white"
                  }`}
                >
                  <Icon name={way.icon} filled className="text-[21px]" />
                </span>
                <span className="mb-3 font-display text-h3">{way.title}</span>
                <span
                  className={`font-body-sm ${active ? "text-white/75" : "text-on-surface-variant"}`}
                >
                  {way.body}
                </span>
                <span
                  className={`mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold ${
                    active ? "text-brand-mint" : "text-primary"
                  }`}
                >
                  {active ? "Selected" : "Get started"}
                  <Icon name={active ? "check" : "arrow_downward"} className="text-[17px]" />
                </span>
              </button>
            );
          })}
        </div>

        <div id="help-form" ref={formRef} className="mx-auto mt-12 max-w-3xl scroll-mt-24">
          <HelpForm key={mode} mode={mode} />
        </div>
      </div>
    </section>
  );
}
