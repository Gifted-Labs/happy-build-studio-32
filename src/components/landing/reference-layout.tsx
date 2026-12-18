import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Icon } from "./motion";
import { ResponsiveImage } from "../site/responsive-image";
import { SiteLink } from "../site/site-link";
import { VideoPlayer } from "../site/video-player";
import { NewsletterForm } from "../forms/newsletter-form";
import { videos, type MediaKey } from "../../lib/media";
import { loadProjects, type Project } from "../../lib/content";
import { SocialBadge, socialLinks } from "../site/social-links";
import { BackToTop } from "../site/back-to-top";

/**
 * Named slots this layout uses, resolved against the manifest in lib/media.ts.
 * Swapping a photograph means changing the manifest, not this file.
 */
const images = {
  hero: "hero",
  about: "about",
  community: "community",
  education: "education",
  water: "water",
  health: "health",
  portrait: "portrait",
} satisfies Record<string, MediaKey>;

const navigation = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Projects", "/projects"],
  ["News", "/news"],
  ["FAQs", "/faq"],
  ["Contact", "/contact"],
];

/** A section stays current on its own pages too: /projects/some-outreach lights Projects. */
function isCurrentSection(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SectionLabel({ children, dark = false }: { children: string; dark?: boolean }) {
  return (
    <span
      className={`mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
        dark ? "bg-white/10 text-white" : "bg-surface-muted text-primary"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-brand-mint" />
      {children}
    </span>
  );
}

export function ActionLink({ href, children }: { href: string; children: string }) {
  return (
    <SiteLink
      href={href}
      className="inline-flex min-h-11 items-center gap-3 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
    >
      {children}
      <span className="grid h-7 w-7 place-items-center rounded-sm bg-white text-navy-900">
        <Icon name="arrow_outward" className="text-[17px]" />
      </span>
    </SiteLink>
  );
}

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useLocation({ select: (location) => location.pathname });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      // Separate on/off thresholds, so resting near one cannot flicker the bar.
      setScrolled((current) => (current ? y > 16 : y > 64));
      setMenuOpen(false);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  /**
   * The outer <nav> never moves; only the bar inside it changes, and only through
   * properties that interpolate (width between two lengths, margin, height,
   * radius, shadow). Switching between centred and full-bleed positioning
   * instead — left/translate against inset — cannot be animated and jumps.
   */
  return (
    <nav
      aria-label="Primary navigation"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center"
    >
      <div
        className={`pointer-events-auto relative backdrop-blur-xl transition-[width,margin,height,border-radius,box-shadow,background-color] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          scrolled
            ? "mt-0 h-16 w-full rounded-none bg-white shadow-md"
            : "mt-5 h-[72px] w-[min(92%,1240px)] rounded-lg bg-white/95 shadow-xl"
        }`}
      >
        <div className="mx-auto flex h-full max-w-max-width items-center justify-between px-5 md:px-7">
          <SiteLink href="/" className="flex items-center gap-2">
            <img
              src="/life-story-bird-navy.png"
              alt=""
              width="895"
              height="990"
              className="h-11 w-auto object-contain"
            />
            <span className="uppercase leading-none text-navy-900">
              <strong className="block font-display text-base">Life Story</strong>
              <span className="mt-1 block text-[0.625rem] font-semibold">Foundation</span>
            </span>
          </SiteLink>
          <div className="hidden items-center gap-7 md:flex">
            {navigation.map(([label, href]) => {
              const current = isCurrentSection(pathname, href);
              return (
                <SiteLink
                  key={label}
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={`relative py-1 text-sm transition-colors hover:text-primary after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-mint after:transition-transform after:duration-300 ${
                    current
                      ? "font-semibold text-primary after:scale-x-100"
                      : "font-medium text-navy-900/80 after:scale-x-0"
                  }`}
                >
                  {label}
                </SiteLink>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((current) => !current)}
              className="grid h-11 w-11 place-items-center rounded-md text-navy-900 transition-colors hover:bg-navy-900/5 md:hidden"
            >
              <Icon name={menuOpen ? "close" : "menu"} className="text-[24px]" />
            </button>
            <SiteLink
              href="/donate"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-navy-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-primary"
            >
              Donate <Icon name="arrow_outward" className="text-[18px]" />
            </SiteLink>
          </div>
        </div>
        {menuOpen ? (
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-lg border border-navy-900/10 bg-white p-2 shadow-2xl md:hidden"
          >
            {navigation.map(([label, href]) => {
              const current = isCurrentSection(pathname, href);
              return (
                <SiteLink
                  key={label}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={current ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-md px-4 text-sm font-semibold transition-colors hover:bg-navy-900/5 hover:text-primary ${
                    current ? "bg-navy-900/5 text-primary" : "text-navy-900/85"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${current ? "bg-brand-mint" : "bg-transparent"}`}
                  />
                  {label}
                </SiteLink>
              );
            })}
          </div>
        ) : null}
      </div>
    </nav>
  );
}

/**
 * Photographs from the foundation's own outreaches, one moment from each, in the
 * order they play. The first is the LCP image, so it should stay the strongest.
 */
const heroSlides: Array<{ src: MediaKey; alt: string }> = [
  {
    src: "hero/01",
    alt: "Pupils at Breman M/A Basic School holding up their new exercise books",
  },
  {
    src: "hero/02",
    alt: "A Life Story Foundation volunteer celebrating with pupils at Breman M/A Basic School",
  },
  {
    src: "hero/03",
    alt: "Children at Remar Kumasi Children's Home with the foodstuffs and groceries donated to them",
  },
  {
    src: "hero/04",
    alt: "A trophy being presented to a young player at the Life Story Foundation jersey donation",
  },
  {
    src: "hero/05",
    alt: "The Life Story Foundation team with members of the Krofrom community at the Christmas outreach",
  },
  {
    src: "hero/06",
    alt: "Volunteers and pupils raising their exercise books at the Books & Pens donation",
  },
];

const SLIDE_MS = 6500;

/**
 * Cross-fading backdrop for the hero.
 *
 * Slides after the first are mounted one step ahead of being shown, so the page
 * pays for one photograph up front and the next downloads while the current one
 * is on screen. It holds still for anyone who prefers reduced motion, pauses
 * while the dots are hovered or focused and while the tab is in the background,
 * and the dots step to any photograph by hand.
 */
function HeroSlideshow() {
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(1);
  const [still, setStill] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStill(true);
  }, []);

  // Keep the next slide mounted so it has loaded by the time it fades in.
  useEffect(() => {
    setMounted((count) => Math.max(count, Math.min(active + 2, heroSlides.length)));
  }, [active]);

  const playing = !still && !held;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setActive((index) => (index + 1) % heroSlides.length);
      }
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  const show = (index: number) => {
    setMounted((count) => Math.max(count, Math.min(index + 2, heroSlides.length)));
    setActive(index);
  };

  return (
    <>
      <div
        aria-roledescription="carousel"
        aria-label="Photographs from our outreaches"
        className="absolute inset-0"
      >
        {heroSlides.slice(0, mounted).map((slide, index) => (
          <div
            key={slide.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${heroSlides.length}`}
            aria-hidden={index !== active}
            className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${
              index === active ? "opacity-100" : "opacity-0"
            }`}
          >
            <ResponsiveImage
              src={slide.src}
              alt={slide.alt}
              width={2000}
              height={1200}
              sizes="100vw"
              priority={index === 0}
              fit="cover"
              className={`h-full w-full object-cover ease-linear motion-safe:transition-transform motion-safe:duration-[8000ms] ${
                index === active && playing ? "scale-100" : "scale-[1.06]"
              }`}
            />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,oklch(0.22_0.08_254/0.92)_0%,oklch(0.22_0.08_254/0.68)_35%,oklch(0.22_0.08_254/0.1)_72%)]" />
      <div
        className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 drop-shadow"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        {heroSlides.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => show(index)}
            aria-label={`Show photograph ${index + 1} of ${heroSlides.length}`}
            aria-current={index === active}
            className="grid h-6 w-6 place-items-center"
          >
            <span
              className={`block h-1.5 rounded-full transition-all duration-300 ${
                index === active ? "w-5 bg-white" : "w-1.5 bg-white/50"
              }`}
            />
          </button>
        ))}
      </div>
    </>
  );
}

function Hero() {
  return (
    // Exactly one screen tall, so the next section only appears on scroll; it
    // grows rather than clipping when a short phone needs more room for the copy.
    <section className="relative flex min-h-svh items-end overflow-hidden bg-navy-900 text-white">
      <HeroSlideshow />
      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-max-width flex-col justify-between px-6 pb-20 pt-36">
        <div className="max-w-md">
          <div className="mb-5 inline-flex items-center gap-3 rounded-full bg-white/10 px-3 py-2 text-sm backdrop-blur-md">
            <div className="flex -space-x-2">
              {[images.portrait, images.about, images.community].map((src) => (
                <ResponsiveImage
                  key={src}
                  src={src}
                  alt=""
                  width={56}
                  height={56}
                  fit="cover"
                  className="h-7 w-7 rounded-full border-2 border-white object-cover"
                />
              ))}
            </div>
            Hope begins with you
          </div>
          <p className="max-w-sm text-sm leading-6 text-white/75">
            Every contribution adds up to real change through learning materials, provisions, and
            sustainable community support.
          </p>
        </div>
        <div className="grid items-end gap-8 md:grid-cols-[1fr_280px]">
          <h1 className="max-w-3xl font-display text-[2.7rem] leading-[1.08] md:text-[4.25rem]">
            Turning small contributions into meaningful impact every day
          </h1>
          <div className="border-l border-white/25 pl-6">
            <p className="font-semibold">Every outreach is funded by people like you.</p>
            <SiteLink
              href="/donate"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-mint"
            >
              Support our work <Icon name="arrow_forward" className="text-[18px]" />
            </SiteLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutCollage() {
  return (
    <section className="bg-surface-page py-24 md:py-32">
      <div className="mx-auto grid max-w-max-width items-center gap-16 px-6 lg:grid-cols-2">
        <div className="relative mx-auto h-[560px] w-full max-w-[520px]">
          <ResponsiveImage
            src={images.about}
            alt="Community volunteer"
            width={666}
            height={760}
            sizes="(min-width: 1024px) 333px, 64vw"
            fit="cover"
            className="absolute left-[13%] top-[8%] h-[380px] w-[64%] rounded-lg object-cover shadow-xl"
          />
          <ResponsiveImage
            src={images.community}
            alt="Community gathering"
            width={448}
            height={440}
            sizes="(min-width: 1024px) 224px, 43vw"
            fit="cover"
            className="absolute right-0 top-0 h-[220px] w-[43%] rounded-lg border-4 border-surface-page object-cover"
          />
          <ResponsiveImage
            src={images.education}
            alt="Education program"
            width={448}
            height={500}
            sizes="(min-width: 1024px) 224px, 43vw"
            fit="cover"
            className="absolute bottom-0 left-0 h-[250px] w-[43%] rounded-lg border-4 border-surface-page object-cover shadow-lg"
          />
        </div>
        <div>
          <SectionLabel>ABOUT US</SectionLabel>
          <h2 className="max-w-xl font-display text-h1 text-navy-900">
            Growing together to create lasting impact
          </h2>
          <p className="mt-5 max-w-xl text-body text-on-surface-variant">
            From grassroots initiatives to larger community programs, we grow with one purpose: to
            serve people with integrity, compassion, and practical support.
          </p>
          <div className="mt-8 rounded-lg bg-white px-6 shadow-sm">
            {[
              [
                "layers",
                "Mission-driven organization",
                "We create meaningful, sustainable change with communities.",
              ],
              [
                "verified",
                "Transparent, trusted, and impactful",
                "Every contribution is directed toward clear and measurable results.",
              ],
            ].map(([icon, title, body], index) => (
              <div
                key={title}
                className={`flex gap-4 py-6 ${index ? "border-t border-border" : ""}`}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white">
                  <Icon name={icon} className="text-[20px]" />
                </span>
                <div>
                  <h3 className="font-display text-lg text-navy-900">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-on-surface-variant">{body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <ActionLink href="/about">More About Us</ActionLink>
            <div className="flex items-center gap-3">
              <ResponsiveImage
                src={images.portrait}
                alt="Foundation director"
                width={88}
                height={88}
                fit="cover"
                className="h-11 w-11 rounded-full object-cover"
              />
              <div>
                <div className="font-semibold text-navy-900">Life Story Team</div>
                <div className="text-sm text-on-surface-variant">Community-led foundation</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServicesMatrix() {
  const services = [
    [
      "school",
      "Education support",
      "Exercise books, pens, and the everyday materials pupils need to learn.",
    ],
    [
      "volunteer_activism",
      "Orphans and children's homes",
      "Provisions, visits, and practical support for children in care.",
    ],
    ["restaurant", "Food security", "Community food programs and practical family assistance."],
    [
      "sports_soccer",
      "Youth and community outreach",
      "Sports kit, festive meals, and relief for people often overlooked.",
    ],
  ];

  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-max-width px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionLabel>OUR SERVICES</SectionLabel>
            <h2 className="max-w-xl font-display text-h1 text-navy-900">
              Delivering support where it is needed most
            </h2>
          </div>
          <div className="max-w-xl lg:justify-self-end">
            <p className="text-body text-on-surface-variant">
              We focus on reaching vulnerable communities with timely assistance and sustainable
              programs.
            </p>
            <div className="mt-6">
              <ActionLink href="/projects">View All Projects</ActionLink>
            </div>
          </div>
        </div>
        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_330px]">
          <div className="grid grid-cols-1 sm:grid-cols-2">
            {services.map(([icon, title, body], index) => (
              <article
                key={title}
                className={`min-h-[220px] border-border p-6 ${index % 2 === 0 ? "sm:border-r" : ""} ${
                  index < 2 ? "border-b" : ""
                }`}
              >
                <span className="mb-5 grid h-11 w-11 place-items-center rounded-full bg-primary text-white">
                  <Icon name={icon} className="text-[20px]" />
                </span>
                <h3 className="font-display text-lg text-navy-900">{title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-on-surface-variant">{body}</p>
                <SiteLink
                  href="/projects"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy-900"
                >
                  Read more <Icon name="arrow_outward" className="text-[16px]" />
                </SiteLink>
              </article>
            ))}
          </div>
          <aside className="relative flex min-h-[460px] flex-col items-center justify-center overflow-hidden rounded-lg bg-navy-900 p-8 text-center text-white">
            <div className="flex -space-x-2">
              {[images.portrait, images.about, images.community, images.education].map((src) => (
                <ResponsiveImage
                  key={src}
                  src={src}
                  alt=""
                  width={80}
                  height={80}
                  fit="cover"
                  className="h-10 w-10 rounded-full border-2 border-navy-900 object-cover"
                />
              ))}
            </div>
            <div className="my-7 h-px w-full bg-white/15" />
            <p className="max-w-[230px] font-display text-xl">
              Join the volunteers and donors behind every outreach
            </p>
            <SiteLink
              href="/contact"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-brand-mint px-5 py-3 font-semibold text-ink-900"
            >
              Contact us <Icon name="arrow_outward" />
            </SiteLink>
            <div className="absolute inset-x-0 bottom-0 h-24 bg-primary/20" />
          </aside>
        </div>
        <div className="mt-12 flex items-center justify-center gap-3 text-sm text-on-surface-variant">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-white">
            <Icon name="call" className="text-[16px]" />
          </span>
          Let us build meaningful work together.{" "}
          <SiteLink href="/contact" className="font-semibold text-primary underline">
            Contact the team
          </SiteLink>
        </div>
      </div>
    </section>
  );
}

function ImpactSplit() {
  return (
    <section className="bg-surface-muted py-24 md:py-32">
      <div className="mx-auto grid max-w-max-width items-center gap-16 px-6 lg:grid-cols-2">
        <div className="relative mx-auto h-[570px] w-full max-w-[520px]">
          <ResponsiveImage
            src={images.community}
            alt="Child receiving support"
            width={790}
            height={1140}
            sizes="(min-width: 1024px) 395px, 76vw"
            fit="cover"
            className="absolute inset-y-0 left-[8%] w-[76%] rounded-lg object-cover"
          />
          <div className="absolute left-0 top-12 rounded-lg bg-white p-5 shadow-xl">
            <strong className="block font-display text-2xl text-navy-900">200+</strong>
            <span className="text-sm text-on-surface-variant">Pupils equipped to learn</span>
          </div>
          <ResponsiveImage
            src={images.water}
            alt="Community project"
            width={436}
            height={420}
            sizes="(min-width: 1024px) 218px, 42vw"
            fit="cover"
            className="absolute bottom-8 right-0 h-[210px] w-[42%] rounded-lg border-4 border-surface-muted object-cover"
          />
        </div>
        <div>
          <SectionLabel>WHY CHOOSE US</SectionLabel>
          <h2 className="font-display text-h1 text-navy-900">
            Transforming generosity into meaningful change
          </h2>
          <p className="mt-5 text-body text-on-surface-variant">
            We provide resources, education, and support to individuals in need and orphans, family
            support.
          </p>
          <div className="mt-8 grid overflow-hidden rounded-lg bg-white shadow-sm md:grid-cols-[1fr_190px]">
            <div className="p-6">
              <h3 className="font-display text-lg text-navy-900">Real-time impact tracking</h3>
              <div className="my-4 h-px bg-border" />
              {[
                "Clear progress reporting",
                "Ongoing project updates",
                "Visible community outcomes",
              ].map((item) => (
                <div
                  key={item}
                  className="mt-4 flex items-center gap-3 text-sm text-on-surface-variant"
                >
                  <Icon name="check_circle" filled className="text-[18px] text-brand-mint" /> {item}
                </div>
              ))}
            </div>
            <ResponsiveImage
              src={images.education}
              alt="Children in a supported community"
              width={600}
              height={440}
              sizes="(min-width: 1024px) 300px, 50vw"
              fit="cover"
              className="h-full min-h-[220px] w-full object-cover"
            />
          </div>
          <div className="mt-8">
            <ActionLink href="/contact">Contact Us</ActionLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The film behind "Watch our story": landscape, so it fills a 16:9 player. */
const storyVideo = videos["jersey-donation-recap"];

/**
 * The play button opens the film in a modal <dialog>, which brings focus
 * trapping, Escape to close and an inert page behind it for free. Closing it
 * pauses playback rather than leaving sound running behind the page.
 */
function StoryBand() {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);

  const open = () => {
    dialog.current?.showModal();
    // Started from the click, so browsers allow it to play with sound.
    void player.current?.play().catch(() => {});
  };

  return (
    <section className="relative flex h-[560px] items-center justify-center overflow-hidden text-center text-white">
      <ResponsiveImage
        src={storyVideo.poster}
        alt=""
        width={1920}
        height={1080}
        sizes="100vw"
        fit="cover"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-navy-900/75" />
      <div className="relative z-10 mx-auto max-w-3xl px-6">
        <SectionLabel dark>WATCH OUR STORY</SectionLabel>
        <h2 className="font-display text-h1">Together we are changing lives</h2>
        <p className="mx-auto mt-5 max-w-2xl text-body text-white/70">
          Collective support from donors, volunteers, and partners provides opportunity and dignity
          to communities.
        </p>
        <button
          type="button"
          onClick={open}
          aria-label={`Play video: ${storyVideo.title} (${storyVideo.duration})`}
          className="group mx-auto mt-14 grid h-20 w-20 place-items-center rounded-full bg-brand-mint text-ink-900 shadow-xl transition-transform duration-300 hover:scale-105"
        >
          <span className="absolute h-20 w-20 rounded-full bg-brand-mint/40 motion-safe:animate-ping" />
          <Icon name="play_arrow" filled className="relative text-[30px]" />
        </button>
        <p className="mt-4 text-sm font-semibold text-white/70">
          Watch the film · {storyVideo.duration}
        </p>
      </div>

      <dialog
        ref={dialog}
        aria-label={storyVideo.title}
        onClose={() => player.current?.pause()}
        onClick={(event) => {
          // A click on the dimmed backdrop lands on the <dialog> itself.
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="m-auto w-[min(92vw,calc(82svh*16/9))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-navy-900/90 backdrop:backdrop-blur-sm"
      >
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close video"
          className="absolute -top-12 right-0 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <Icon name="close" className="text-[22px]" />
        </button>
        <VideoPlayer ref={player} video={storyVideo} className="rounded-lg shadow-2xl" />
      </dialog>
    </section>
  );
}

function CauseGallery() {
  const causes = [
    [
      images.education,
      "Education",
      "Education for children and young people",
      "/projects#education",
    ],
    [
      images.community,
      "Community",
      "Festive meals and relief for people often overlooked",
      "/projects/krofrom-christmas-outreach",
    ],
    [
      images.about,
      "Children's Homes",
      "Provisions and visits for children in care",
      "/projects/remar-childrens-home",
    ],
  ];

  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-max-width px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionLabel>OUR CAUSES</SectionLabel>
            <h2 className="max-w-xl font-display text-h1 text-navy-900">
              Dedicated to meaningful and lasting change
            </h2>
          </div>
          <div className="max-w-xl lg:justify-self-end">
            <p className="text-body text-on-surface-variant">
              We focus on programs that address root causes and help communities build lasting
              capacity.
            </p>
            <div className="mt-6">
              <ActionLink href="/contact">Contact Us Now</ActionLink>
            </div>
          </div>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {causes.map(([image, category, title, href]) => (
            <article key={title} className="group relative aspect-[4/5] overflow-hidden rounded-lg">
              <ResponsiveImage
                src={image}
                alt=""
                width={800}
                height={1000}
                sizes="(min-width: 768px) 33vw, 100vw"
                fit="cover"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur">
                  {category}
                </span>
                <h3 className="mt-6 font-display text-xl">{title}</h3>
                <SiteLink
                  href={href}
                  className="mt-5 flex items-center justify-between border-t border-white/25 pt-4 text-sm font-semibold"
                >
                  Read more <Icon name="arrow_outward" />
                </SiteLink>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 text-center text-sm text-on-surface-variant">
          Find the cause that speaks to you.{" "}
          <SiteLink href="/projects" className="font-semibold text-primary underline">
            Explore all projects
          </SiteLink>
        </div>
      </div>
    </section>
  );
}

function Highlights() {
  const features = [
    ["encrypted", "Secure giving", "Clear and responsible donation stewardship."],
    ["monitoring", "Impact tracking", "Project milestones and measurable outcomes."],
    ["diversity_3", "Support where needed", "Learning materials, children's homes, and relief."],
  ];
  const stats = [
    ["2019", "Serving since"],
    ["200+", "Pupils given materials"],
    ["100+", "Plates served at Krofrom"],
  ];

  return (
    <section className="bg-surface-page py-24 md:py-32">
      <div className="mx-auto max-w-max-width px-6 text-center">
        <SectionLabel>OUR CORE FEATURES</SectionLabel>
        <h2 className="font-display text-h1 text-navy-900">Highlights of our impactful work</h2>
        <p className="mx-auto mt-4 max-w-2xl text-body text-on-surface-variant">
          Built to connect generosity with transparent and meaningful community outcomes.
        </p>
        <div className="mt-14 grid gap-8 text-left md:grid-cols-3">
          {features.map(([icon, title, body]) => (
            <div key={title} className="flex gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white">
                <Icon name={icon} className="text-[20px]" />
              </span>
              <div>
                <h3 className="font-display text-lg text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-on-surface-variant">{body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-14 grid overflow-hidden rounded-lg bg-navy-900 p-8 text-left text-white shadow-xl md:grid-cols-3 md:p-12">
          {stats.map(([number, label], index) => (
            <div
              key={label}
              className={`py-6 md:px-8 ${index ? "border-t border-white/15 md:border-l md:border-t-0" : ""}`}
            >
              <span className="mb-8 grid h-11 w-11 place-items-center rounded-full bg-brand-mint text-ink-900">
                <Icon name="favorite" filled className="text-[19px]" />
              </span>
              <strong className="block font-display text-4xl">{number}</strong>
              <div className="my-4 h-px bg-white/15" />
              <span className="font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Maps a flat 300x650 screen onto the tilted screen of public/donate/phone-frame.png
 * (686x830): a best-fit 2D slant of the screen's corners in that image, with a little
 * bleed so the edges tuck under the bezel. Deliberately 2D: a matrix3d perspective
 * fits more exactly, but GPU-rendered Chrome then skips painting the text until a
 * hover forces a repaint. Recalculate if the mockup changes.
 */
const PHONE_SCREEN_TRANSFORM = "matrix(0.9656,-0.03804,-0.22205,1.12421,248.92,45.69)";

function DonationPhone() {
  const [amount, setAmount] = useState(50);
  const amounts = [10, 25, 50, 100, 250, 500];
  const valid = Number.isFinite(amount) && amount > 0;

  return (
    <div className="relative mx-auto h-[415px] w-[343px] sm:h-[581px] sm:w-[480px]">
      <div className="absolute left-1/2 top-1/2 h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-mint/25 blur-3xl" />
      <div className="absolute left-0 top-0 h-[830px] w-[686px] origin-top-left scale-50 sm:scale-[0.7]">
        <div
          className="absolute left-0 top-0 flex h-[650px] w-[300px] origin-top-left flex-col overflow-hidden rounded-[34px] bg-surface-page px-5 pb-7 pt-14 text-ink-900"
          style={{ transform: PHONE_SCREEN_TRANSFORM }}
        >
          <div className="flex items-center gap-3">
            <img
              src="/life-story-bird-navy.png"
              alt=""
              width="895"
              height="990"
              className="h-9 w-auto"
            />
            <div>
              <div className="text-xs text-on-surface-variant">Give to</div>
              <div className="font-display text-sm text-navy-900">Life Story Foundation</div>
            </div>
          </div>
          <div className="mt-5 rounded-xl bg-navy-900 p-5 text-white">
            <div className="text-xs text-white/65">You are giving</div>
            <div className="mt-1 font-display text-4xl">
              GH₵{valid ? amount.toLocaleString("en-GH") : "0"}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-brand-mint">
              <Icon name="favorite" filled className="text-[14px]" /> to Life Story Limited
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {amounts.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAmount(value)}
                aria-pressed={amount === value}
                className={`h-11 rounded-lg text-sm font-semibold transition-colors ${amount === value ? "bg-brand-mint text-ink-900" : "bg-white text-navy-900 shadow-sm"}`}
              >
                {value}
              </button>
            ))}
          </div>
          <label className="mt-3 flex h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm shadow-sm">
            <span className="text-on-surface-variant">Other</span>
            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={valid ? amount : ""}
              onChange={(event) => setAmount(Number(event.target.value))}
              aria-label="Custom donation amount in cedis"
              className="min-w-0 flex-1 bg-transparent text-right font-semibold text-navy-900 outline-none"
            />
          </label>
          <SiteLink
            href={valid ? `/donate?amount=${amount}` : "/donate"}
            className="mt-auto flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Give {valid ? `GH₵${amount.toLocaleString("en-GH")}` : "now"}
            <Icon name="arrow_forward" className="text-[18px]" />
          </SiteLink>
          <div className="mt-4 flex items-center justify-center gap-3 text-[11px] text-on-surface-variant">
            Pay by
            <img src="/payments/mtn-momo.png" alt="MTN MoMo" className="h-5 w-auto" />
            <img src="/payments/zenith-bank.png" alt="Zenith Bank" className="h-5 w-auto" />
          </div>
        </div>
        <img
          src="/donate/phone-frame.png"
          alt=""
          width="686"
          height="830"
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
        />
      </div>
    </div>
  );
}

function DonationSection() {
  return (
    <section className="overflow-hidden bg-navy-900 py-24 text-white md:py-32">
      <div className="mx-auto grid max-w-max-width items-center gap-16 px-6 lg:grid-cols-2">
        <div>
          <SectionLabel dark>MAKE A DONATION</SectionLabel>
          <h2 className="max-w-xl font-display text-h1">Your kindness can change a life today</h2>
          <p className="mt-5 max-w-xl text-body text-white/70">
            Every contribution helps provide education, provisions, support, and hope.
          </p>
          <div className="mt-14 flex gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-mint text-ink-900">
              <Icon name="smartphone" />
            </span>
            <div>
              <h3 className="font-display text-lg">Give in a few taps</h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-white/65">
                Pick an amount on the phone, then send it by MTN MoMo or bank transfer. The
                foundation&apos;s account details are on the next page.
              </p>
            </div>
          </div>
          <div className="mt-12 flex flex-wrap gap-6 border-t border-white/15 pt-6 text-sm text-white/65">
            <span className="flex items-center gap-2">
              <Icon name="check_circle" filled className="text-brand-mint" /> Straight to the
              foundation&apos;s account
            </span>
            <span className="flex items-center gap-2">
              <Icon name="check_circle" filled className="text-brand-mint" /> Every gift confirmed
            </span>
          </div>
        </div>
        <DonationPhone />
      </div>
    </section>
  );
}

function FaqSection() {
  const questions = [
    [
      "Can I make a recurring monthly donation?",
      "Yes. Our team can help arrange a reliable monthly giving plan for your preferred cause.",
    ],
    [
      "How do I know my donation is used effectively?",
      "We share project updates, program milestones, and clear reports on community outcomes.",
    ],
    [
      "Can I volunteer with the foundation?",
      "Yes. Visit our Get Involved page to see current opportunities and ways to contribute.",
    ],
    [
      "How can I support a specific project?",
      "Contact our team or select a program area on the Projects page.",
    ],
    [
      "How do I receive updates?",
      "Follow our News page, where every outreach is posted with the photographs from the day, or join our newsletter below.",
    ],
  ];
  const [open, setOpen] = useState(0);
  return (
    <section className="bg-surface-page py-24 md:py-32">
      <div className="mx-auto grid max-w-max-width items-center gap-16 px-6 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-[520px]">
          <ResponsiveImage
            src={images.about}
            alt="Community support"
            width={854}
            height={1068}
            sizes="(min-width: 1024px) 427px, 82vw"
            fit="cover"
            className="aspect-[4/5] w-[82%] rounded-lg object-cover"
          />
        </div>
        <div>
          <SectionLabel>FREQUENTLY ASKED QUESTIONS</SectionLabel>
          <h2 className="font-display text-h1 text-navy-900">
            Your questions answered with transparency and care
          </h2>
          <div className="mt-8 space-y-3">
            {questions.map(([question, answer], index) => (
              <div key={question} className="overflow-hidden rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setOpen(open === index ? -1 : index)}
                  className="flex min-h-16 w-full items-center justify-between gap-4 px-5 text-left font-semibold text-navy-900"
                >
                  <span>
                    {index + 1}. {question}
                  </span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-white">
                    <Icon name={open === index ? "remove" : "add"} className="text-[18px]" />
                  </span>
                </button>
                {open === index ? (
                  <p className="border-t border-border px-5 py-5 text-sm leading-6 text-on-surface-variant">
                    {answer}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
          <div className="mt-8">
            <ActionLink href="/faq">View All FAQs</ActionLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function TestimonialBand() {
  return (
    <section className="relative min-h-[600px] overflow-hidden py-24 text-white">
      <ResponsiveImage
        src={images.hero}
        alt="Community volunteers"
        width={2000}
        height={1200}
        sizes="100vw"
        fit="cover"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-navy-900/70" />
      <div className="relative z-10 mx-auto grid min-h-[410px] max-w-max-width items-end gap-12 px-6 lg:grid-cols-2">
        <div>
          <div className="mb-5 inline-flex items-center gap-3 rounded-full bg-white/10 px-3 py-2 text-sm">
            <div className="flex -space-x-2">
              {[images.portrait, images.about, images.community].map((src) => (
                <ResponsiveImage
                  key={src}
                  src={src}
                  alt=""
                  width={56}
                  height={56}
                  fit="cover"
                  className="h-7 w-7 rounded-full border-2 border-white object-cover"
                />
              ))}
            </div>
            Our commitment
          </div>
          <h2 className="max-w-xl font-display text-h1">
            Dignity and compassion at every outreach
          </h2>
        </div>
        <blockquote className="rounded-lg bg-white p-8 text-ink-900 shadow-2xl md:p-10">
          <p className="font-display text-xl leading-8">
            We believe in treating everyone with respect and compassion, aiming to extend help and
            show love to all who reach out to us.
          </p>
          <div className="mt-12 flex items-center gap-3 border-t border-border pt-6">
            <img
              src="/life-story-bird-navy.png"
              alt=""
              width="895"
              height="990"
              className="h-11 w-auto object-contain"
            />
            <div>
              <cite className="not-italic font-semibold">Life Story Charitable Foundation</cite>
              <div className="text-sm text-on-surface-variant">Our commitment</div>
            </div>
          </div>
        </blockquote>
      </div>
    </section>
  );
}

/**
 * The three most recent outreaches. The home page is prerendered at deploy time,
 * so these are fetched in the browser instead — an outreach published in /admin
 * shows up here without a deploy. Until they arrive, or if they cannot be read,
 * the section stays out of the page rather than showing anything invented.
 */
function Stories() {
  const [stories, setStories] = useState<Project[]>([]);

  useEffect(() => {
    let active = true;
    loadProjects()
      .then((projects) => {
        if (active) setStories(projects.slice(0, 3));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (stories.length === 0) return null;

  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-max-width px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionLabel>LATEST STORIES</SectionLabel>
            <h2 className="max-w-xl font-display text-h1 text-navy-900">
              Stories, updates, and impact that inspire change
            </h2>
          </div>
          <div className="max-w-xl lg:justify-self-end">
            <p className="text-body text-on-surface-variant">
              Our most recent outreaches, with the photographs taken on the day.
            </p>
            <div className="mt-6">
              <ActionLink href="/news">View All Stories</ActionLink>
            </div>
          </div>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {stories.map(({ slug, heroImage, date, title }) => (
            <SiteLink
              key={slug}
              href={`/projects/${slug}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-lg"
            >
              <ResponsiveImage
                src={heroImage}
                alt=""
                width={800}
                height={1000}
                sizes="(min-width: 768px) 33vw, 100vw"
                fit="cover"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <div className="flex items-center gap-2 text-sm text-white/75">
                  <Icon name="calendar_month" className="text-[17px]" /> {date}
                </div>
                <h3 className="mt-4 font-display text-xl">{title}</h3>
              </div>
            </SiteLink>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <>
      <footer className="bg-navy-900 py-16 text-white/70">
        <div className="mx-auto max-w-max-width px-6">
          <div className="flex flex-col justify-between gap-8 border-b border-white/15 pb-10 md:flex-row md:items-center">
            <SiteLink href="/" className="flex items-center gap-3">
              <img
                src="/life-story-bird-white.png"
                alt=""
                width="895"
                height="990"
                className="h-12 w-auto"
              />
              <span className="font-display text-xl uppercase text-white">
                Life Story Foundation
              </span>
            </SiteLink>
            <div className="flex items-center gap-4">
              <span className="font-semibold text-white">Follow our work</span>
              {socialLinks.map(({ platform, href }) => (
                <a
                  key={platform}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Life Story Foundation on ${platform}`}
                  className="transition-transform hover:-translate-y-0.5"
                >
                  <SocialBadge platform={platform} className="h-9 w-9" />
                </a>
              ))}
            </div>
          </div>
          <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="font-display text-lg text-white">Quick Links</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {navigation.map(([label, href]) => (
                  <li key={label}>
                    <SiteLink href={href} className="hover:text-brand-mint">
                      {label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg text-white">Our Projects</h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <SiteLink href="/projects#education">Education support</SiteLink>
                </li>
                <li>
                  <SiteLink href="/projects/remar-childrens-home">Children's homes</SiteLink>
                </li>
                <li>
                  <SiteLink href="/projects/krofrom-christmas-outreach">
                    Community outreach
                  </SiteLink>
                </li>
                <li>
                  <SiteLink href="/projects#community">Community support</SiteLink>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg text-white">Get Involved</h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <SiteLink href="/get-involved#volunteer">Volunteer</SiteLink>
                </li>
                <li>
                  <SiteLink href="/get-involved#partner">Partner</SiteLink>
                </li>
                <li>
                  <SiteLink href="/get-involved#fundraise">Fundraise</SiteLink>
                </li>
                <li>
                  <SiteLink href="/donate">Monthly giving</SiteLink>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg text-white">Stay Connected</h3>
              <p className="mt-5 text-sm leading-6">
                Receive project updates and community stories.
              </p>
              <NewsletterForm />
            </div>
          </div>
          <div className="border-t border-white/15 pt-8 text-center text-sm">
            Copyright {new Date().getFullYear()} Life Story Foundation. All rights reserved.
          </div>
        </div>
      </footer>
      <BackToTop />
    </>
  );
}

export function ReferenceLandingPage() {
  return (
    <div className="min-h-screen bg-surface-page font-body text-on-surface antialiased">
      <LandingNav />
      <main>
        <Hero />
        <AboutCollage />
        <ServicesMatrix />
        <ImpactSplit />
        <StoryBand />
        <CauseGallery />
        <Highlights />
        <DonationSection />
        <FaqSection />
        <TestimonialBand />
        <Stories />
      </main>
      <LandingFooter />
    </div>
  );
}
