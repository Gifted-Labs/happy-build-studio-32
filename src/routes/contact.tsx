import { createFileRoute } from "@tanstack/react-router";
import { ActionBand, InfoGrid, PageShell, siteImages } from "../components/site/page-shell";
import { Icon } from "../components/landing/motion";
import { SectionLabel } from "../components/landing/reference-layout";
import { ContactForm } from "../components/forms/contact-form";
import { SocialBadge, socialLinks } from "../components/site/social-links";

export const Route = createFileRoute("/contact")({ component: ContactPage });

/** WhatsApp's glyph (Simple Icons, CC0). Material Symbols carries no brand marks. */
function WhatsAppLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function ContactPage() {
  return (
    <PageShell
      eyebrow="CONTACT US"
      title="Let us talk about how you can help"
      intro="Questions about projects, partnerships, volunteering, or donations are welcome. Our team will direct your message to the right person."
      image={siteImages.community}
    >
      <section className="bg-surface-page py-24 md:py-32">
        <div className="mx-auto grid max-w-max-width gap-12 px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionLabel>CONTACT DETAILS</SectionLabel>
            <h2 className="font-display text-h1 text-navy-900">
              Start a conversation with our team
            </h2>
            <p className="mt-5 text-body text-on-surface-variant">
              Tell us what you care about and how you would like to contribute. We will direct your
              message to the right person.
            </p>
            <div className="mt-10 space-y-3 rounded-lg bg-navy-900 p-7 text-white">
              {/* The Gmail address is long enough to overflow a phone, so it may wrap. */}
              {[
                "admin@lifestorycharitablefoundation.com",
                "info.lifestorycharitablefoundation12@gmail.com",
              ].map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  className="flex min-h-14 items-center gap-4 border-b border-white/15 pb-3 hover:text-brand-mint"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-mint text-ink-900">
                    <Icon name="mail" className="text-[19px]" />
                  </span>
                  <span className="min-w-0 wrap-anywhere">{email}</span>
                </a>
              ))}
              {/* tel: uses the international form so the link works from abroad. */}
              <a
                href="tel:+233550446478"
                className="flex min-h-14 items-center gap-4 border-b border-white/15 pb-3 hover:text-brand-mint"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-mint text-ink-900">
                  <Icon name="call" className="text-[19px]" />
                </span>
                055 044 6478
              </a>
              {/* wa.me opens a chat in the app, or WhatsApp Web on a desktop. */}
              <a
                href="https://wa.me/233545765993"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Chat with us on WhatsApp: 054 576 5993"
                className="flex min-h-14 items-center gap-4 border-b border-white/15 pb-3 hover:text-brand-mint"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-mint text-ink-900">
                  <WhatsAppLogo className="h-[19px] w-[19px]" />
                </span>
                <span>
                  054 576 5993
                  <span className="block text-xs text-white/65">WhatsApp</span>
                </span>
              </a>
              {socialLinks.map(({ platform, handle, href }) => (
                <a
                  key={platform}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Follow us on ${platform}: ${handle}`}
                  className="flex min-h-14 items-center gap-4 border-b border-white/15 pb-3 hover:text-brand-mint"
                >
                  <SocialBadge platform={platform} />
                  <span>
                    {handle}
                    <span className="block text-xs text-white/65">{platform}</span>
                  </span>
                </a>
              ))}
              <div className="flex min-h-14 items-center gap-4">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-mint text-ink-900">
                  <Icon name="location_on" className="text-[19px]" />
                </span>
                Kumasi, Ghana
              </div>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
      <InfoGrid
        eyebrow="HOW WE CAN HELP"
        title="Connect with the right part of the foundation"
        items={[
          {
            icon: "volunteer_activism",
            title: "Volunteering",
            body: "Ask about current roles, time commitments, and practical ways to contribute.",
          },
          {
            icon: "handshake",
            title: "Partnerships",
            body: "Discuss funding, expertise, equipment, services, or a long-term collaboration.",
          },
          {
            icon: "favorite",
            title: "Donations",
            body: "Get help choosing a cause, confirming a gift, or arranging regular support.",
          },
          {
            icon: "campaign",
            title: "Media and Stories",
            body: "Request project information, community updates, or communications support.",
          },
        ]}
      />
      <ActionBand
        title="Ready to take the next step?"
        body="Explore the practical ways your time, skills, or support can strengthen a community program."
        actionLabel="Get Involved"
        actionHref="/get-involved"
      />
    </PageShell>
  );
}
