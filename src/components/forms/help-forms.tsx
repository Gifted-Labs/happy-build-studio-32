import { useState, type FormEvent } from "react";

import { Icon } from "../landing/motion";
import { SiteLink } from "../site/site-link";
import { TurnstileWidget } from "../site/turnstile-widget";
import { useSubmission } from "../site/use-submission";
import type { GiftType, Submission } from "../../lib/submissions";
import {
  Field,
  SelectField,
  SubmissionError,
  SubmissionSuccess,
  SubmitButton,
  TextareaField,
} from "./fields";

/**
 * The forms behind each way to help: volunteering, partnering, giving money or
 * items, and joining a workshop.
 *
 * One component rather than four because they share everything but their
 * questions — the submit pipeline, the spam check, the success state. Each still
 * files into the inbox as what it is: a gift is a donation enquiry, the rest are
 * volunteer-kind submissions told apart by `interest`, and the questions only
 * one form asks travel as labelled `details`.
 *
 * Given a `project`, a submission is recorded against that upcoming project.
 *
 * Key it by `mode` when the mode can change: the spam-check token is minted for
 * one form's action, so a switch needs a fresh widget and fresh state.
 */

export type HelpMode = "volunteer" | "partner" | "donate" | "workshop";

export type HelpProject = { slug: string; title: string };

type Copy = { heading: string; intro: string; submit: string; success: [string, string] };

const COPY: Record<HelpMode, Copy> = {
  volunteer: {
    heading: "Volunteer with us",
    intro:
      "Tell us where you would like to help and when you are free. We will match you with an outreach and explain what the day involves.",
    submit: "Sign Up to Volunteer",
    success: [
      "Thank you for stepping forward",
      "We have received your details, and a member of our team will reach out shortly to talk through how you would like to help. A confirmation is on its way to your inbox.",
    ],
  },
  partner: {
    heading: "Partner with the Foundation",
    intro:
      "For NGOs, foundations, businesses, schools and faith groups. Tell us about your organisation and how you would like to work together.",
    submit: "Send Partnership Enquiry",
    success: [
      "Thank you for reaching out",
      "We have received your organisation's details, and a member of our team will be in touch shortly to talk through how we could work together. A confirmation is on its way to your inbox.",
    ],
  },
  donate: {
    heading: "Give money or items",
    intro:
      "Give in cash, by bank transfer or Mobile Money, or donate items such as books, food, clothing or sanitary products. We will confirm the details with you.",
    submit: "Send My Pledge",
    success: [
      "Thank you for your kindness",
      "We have received your pledge, and a member of our team will reach out shortly to arrange everything with you. A confirmation is on its way to your inbox.",
    ],
  },
  workshop: {
    heading: "Join a workshop",
    intro:
      "Register your interest and we will let you know when the next workshop is scheduled, with the date, venue and what to bring.",
    submit: "Register for a Workshop",
    success: [
      "You are on the list",
      "We have received your registration, and our team will be in touch with the date and venue of the next workshop. A confirmation is on its way to your inbox.",
    ],
  },
};

const options = (values: string[]): Array<[string, string]> => values.map((v) => [v, v]);

const VOLUNTEER_AREAS = options([
  "Wherever I am needed",
  "Education and school outreaches",
  "Health and hygiene",
  "Events and logistics",
  "Photography, video and social media",
  "Administration and fundraising",
]);

const AVAILABILITY = options([
  "Flexible",
  "Weekends",
  "Weekdays",
  "Only for specific outreaches",
  "Remote / online only",
]);

const ORGANISATION_TYPES = options([
  "NGO or charity",
  "Foundation or trust",
  "Business or company",
  "School or university",
  "Church or faith group",
  "Government or public body",
  "Community group",
  "Other",
]);

const PARTNERSHIP_TYPES = options([
  "Funding a project",
  "Donating goods or equipment",
  "Expertise or professional services",
  "Co-hosting an outreach",
  "Media and publicity",
  "Something else",
]);

const DELIVERY = options(["I will drop the items off", "Please arrange a pickup", "Not sure yet"]);

const WORKSHOP_TOPICS = options([
  "Any upcoming workshop",
  "Community development",
  "Health and hygiene education",
  "Youth mentorship and careers",
  "Volunteering and fundraising skills",
]);

const ATTENDING_AS = options(["Myself", "A group, school or organisation"]);

/** Form values as strings, trimmed; empty answers are left out entirely. */
function read(form: HTMLFormElement) {
  const values = new FormData(form);
  return (key: string) => String(values.get(key) ?? "").trim();
}

function compact(record: Record<string, string>): Record<string, string> | undefined {
  const entries = Object.entries(record).filter(([, value]) => value);
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export function HelpForm({
  mode,
  project,
  className,
}: {
  mode: HelpMode;
  project?: HelpProject;
  className?: string;
}) {
  const { state, submit, reset, isSubmitting, fieldError } = useSubmission();
  const [token, setToken] = useState<string | null>(null);
  // Bumped after a failed submission to issue a fresh, unspent challenge.
  const [challengeAttempt, setChallengeAttempt] = useState(0);
  const [giftType, setGiftType] = useState<GiftType>("cash");
  /** Required answers that live in `details`, which the server cannot check. */
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  /** Kept for the success panel, which offers the payment details for a cash gift. */
  const [pledged, setPledged] = useState<number | null>(null);

  const copy = COPY[mode];
  const kind = mode === "donate" ? "donation-enquiry" : "volunteer";
  const error = (field: string) => localErrors[field] ?? fieldError(field);

  function payload(get: (key: string) => string): Submission | null {
    const base = {
      name: get("name"),
      email: get("email"),
      ...(get("phone") ? { phone: get("phone") } : {}),
      ...(get("message") ? { message: get("message") } : {}),
      ...(project ? { projectSlug: project.slug } : {}),
      turnstileToken: token ?? "",
    };

    switch (mode) {
      case "volunteer":
        return {
          kind: "volunteer",
          interest: "volunteer",
          ...base,
          details: compact({ "Area of interest": get("area"), Availability: get("availability") }),
        };
      case "partner": {
        if (!get("organisation")) {
          setLocalErrors({ organisation: "Your organisation's name is required" });
          return null;
        }
        return {
          kind: "volunteer",
          interest: "partner",
          ...base,
          details: compact({
            Organisation: get("organisation"),
            "Organisation type": get("organisationType"),
            Partnership: get("partnership"),
            Website: get("website"),
          }),
        };
      }
      case "workshop":
        return {
          kind: "volunteer",
          interest: "workshops",
          ...base,
          details: compact({
            "Workshop topic": get("topic"),
            "Attending as": get("attendingAs"),
            "Group size": get("groupSize"),
          }),
        };
      case "donate":
        return {
          kind: "donation-enquiry",
          giftType,
          ...base,
          ...(giftType === "cash"
            ? { amount: Number(get("amount") || 0) || undefined }
            : { items: get("items"), details: compact({ Delivery: get("delivery") }) }),
        } as Submission;
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLocalErrors({});
    const form = event.currentTarget;
    const data = payload(read(form));
    if (!data) return;

    const result = await submit(data);
    if (result.ok) {
      setPledged(data.kind === "donation-enquiry" ? (data.amount ?? null) : null);
      form.reset();
    } else {
      setChallengeAttempt((attempt) => attempt + 1);
    }
  }

  if (state.status === "success") {
    return (
      <div className={className}>
        <SubmissionSuccess
          title={copy.success[0]}
          body={copy.success[1]}
          reference={state.reference}
          onReset={() => {
            setPledged(null);
            reset();
          }}
        />
        {mode === "donate" && giftType === "cash" ? (
          <SiteLink
            href={pledged ? `/donate?amount=${pledged}` : "/donate"}
            className="mt-4 flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-navy-800"
          >
            See how to send your gift <Icon name="arrow_outward" className="text-[18px]" />
          </SiteLink>
        ) : null}
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={`grid gap-5 rounded-lg bg-white p-6 shadow-xl md:grid-cols-2 md:p-8 ${className ?? ""}`}
    >
      <div className="md:col-span-2">
        <h3 className="font-display text-h3 text-navy-900">{copy.heading}</h3>
        <p className="mt-2 text-body-sm text-on-surface-variant">
          {project ? (
            <>
              Towards <strong className="text-navy-900">{project.title}</strong>.{" "}
            </>
          ) : null}
          {copy.intro}
        </p>
      </div>

      {state.status === "error" ? (
        <div className="md:col-span-2">
          <SubmissionError>{state.message}</SubmissionError>
        </div>
      ) : null}

      {mode === "partner" ? (
        <>
          <Field
            name="organisation"
            label="Organisation name"
            required
            autoComplete="organization"
            className="md:col-span-2"
            error={error("organisation")}
          />
          <SelectField
            name="organisationType"
            label="Type of organisation"
            options={ORGANISATION_TYPES}
          />
          <SelectField
            name="partnership"
            label="How would you like to partner?"
            options={PARTNERSHIP_TYPES}
          />
        </>
      ) : null}

      {mode === "donate" ? (
        <fieldset className="md:col-span-2">
          <legend className="text-sm font-semibold text-navy-900">
            What would you like to give?
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {(
              [
                ["cash", "payments", "Money", "Bank transfer or MoMo"],
                ["items", "inventory_2", "Items", "Books, food, clothing…"],
              ] as const
            ).map(([value, icon, label, hint]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-md border p-4 transition-colors ${
                  giftType === value
                    ? "border-primary bg-primary/5 ring-4 ring-primary/10"
                    : "border-input hover:border-primary/50"
                }`}
              >
                <input
                  type="radio"
                  name="giftType"
                  value={value}
                  checked={giftType === value}
                  onChange={() => setGiftType(value)}
                  className="sr-only"
                />
                <Icon name={icon} className="text-[22px] text-primary" />
                <span>
                  <span className="block font-semibold text-navy-900">{label}</span>
                  <span className="block text-xs text-on-surface-variant">{hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {mode === "donate" && giftType === "cash" ? (
        <Field
          name="amount"
          label="Amount in Ghana cedis"
          type="number"
          inputMode="numeric"
          min={1}
          required
          placeholder="100"
          className="md:col-span-2"
          error={error("amount")}
        />
      ) : null}

      {mode === "donate" && giftType === "items" ? (
        <>
          <TextareaField
            name="items"
            label="What would you like to donate?"
            required
            rows={3}
            placeholder="e.g. 50 exercise books, 2 bags of rice, gently used children's clothes"
            className="md:col-span-2"
            error={error("items")}
          />
          <SelectField
            name="delivery"
            label="Getting the items to us"
            options={DELIVERY}
            className="md:col-span-2"
          />
        </>
      ) : null}

      <Field
        name="name"
        label={mode === "partner" ? "Your name" : "Full name"}
        required
        autoComplete="name"
        error={error("name")}
      />
      <Field
        name="email"
        label="Email address"
        type="email"
        required
        autoComplete="email"
        error={error("email")}
      />
      <Field
        name="phone"
        label="Phone or WhatsApp (optional)"
        autoComplete="tel"
        placeholder="+233 …"
        className={mode === "partner" ? undefined : "md:col-span-2"}
        error={error("phone")}
      />
      {mode === "partner" ? (
        <Field name="website" label="Website (optional)" autoComplete="url" />
      ) : null}

      {mode === "volunteer" ? (
        <>
          <SelectField
            name="area"
            label="Where would you like to help?"
            options={VOLUNTEER_AREAS}
          />
          <SelectField name="availability" label="When are you available?" options={AVAILABILITY} />
        </>
      ) : null}

      {mode === "workshop" ? (
        <>
          <SelectField
            name="topic"
            label="Which workshop interests you?"
            options={WORKSHOP_TOPICS}
          />
          <SelectField name="attendingAs" label="Who is attending?" options={ATTENDING_AS} />
          <Field
            name="groupSize"
            label="Number of people (optional)"
            type="number"
            inputMode="numeric"
            min={1}
            className="md:col-span-2"
          />
        </>
      ) : null}

      <TextareaField
        name="message"
        label={
          mode === "volunteer"
            ? "Your skills or experience (optional)"
            : mode === "partner"
              ? "Tell us about the partnership you have in mind (optional)"
              : "Anything we should know? (optional)"
        }
        rows={4}
        className="md:col-span-2"
        error={error("message")}
      />

      <div className="md:col-span-2">
        <TurnstileWidget onToken={setToken} action={kind} resetSignal={challengeAttempt} />
      </div>

      <SubmitButton
        pending={isSubmitting}
        disabled={!token}
        className="md:col-span-2 md:justify-self-start"
      >
        {copy.submit} <Icon name="arrow_outward" />
      </SubmitButton>
    </form>
  );
}
