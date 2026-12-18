import { z } from "zod";

/**
 * Shapes for every form on the site. Shared by the client (to validate before
 * submitting) and the server function (which re-validates — client-side checks
 * are a convenience, never a trust boundary).
 */

const email = z
  .string()
  .trim()
  .min(1, "Email address is required")
  .max(254)
  .email("Enter a valid email address");

const name = z.string().trim().min(1, "Your name is required").max(120);

const message = z.string().trim().min(1, "A message is required").max(4000);

/** Present on every submission; verified server-side before anything is stored. */
const common = { turnstileToken: z.string().min(1, "Please complete the spam check") };

const phone = z
  .string()
  .trim()
  .max(40)
  .regex(/^[+\d][\d\s()-]*$/, "Enter a valid phone number")
  .optional();

/**
 * Answers to the questions only one form asks — organisation, workshop topic and
 * so on — as label → answer. Stored as JSON and shown verbatim in the inbox, so
 * a form can ask a new question without a migration. Capped so the field cannot
 * be used to park arbitrary data.
 */
const details = z
  .record(z.string().trim().min(1).max(60), z.string().trim().max(1000))
  .refine((value) => Object.keys(value).length <= 10, "Too many details")
  .optional();

/** The upcoming project a contribution is for. Checked against D1 on submit. */
const projectSlug = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(80)
  .optional();

/** Optional extras any person-facing form may send. */
const extras = { phone, details, projectSlug };

export const contactSchema = z.object({
  kind: z.literal("contact"),
  name,
  email,
  subject: z.string().trim().min(1, "A subject is required").max(200),
  message,
  ...common,
});

export const GIFT_TYPES = ["cash", "items"] as const;
export type GiftType = (typeof GIFT_TYPES)[number];

export const donationEnquirySchema = z.object({
  kind: z.literal("donation-enquiry"),
  name,
  email,
  /** Absent means cash, which is all the original donation form offered. */
  giftType: z.enum(GIFT_TYPES).optional(),
  // Whole cedis. Capped to keep an obvious typo out of the notification email.
  // Required for cash; see the refinement on `submissionSchema`.
  amount: z.coerce
    .number()
    .int("Enter a whole number of cedis")
    .positive("Enter an amount greater than zero")
    .max(10_000_000, "Please contact us directly for gifts of this size")
    .optional(),
  /** What is being given, for an items donation. */
  items: z.string().trim().max(2000).optional(),
  message: message.optional(),
  ...extras,
  ...common,
});

export const newsletterSchema = z.object({
  kind: z.literal("newsletter"),
  email,
  ...common,
});

export const INTERESTS = ["volunteer", "partner", "fundraise", "workshops"] as const;
export type Interest = (typeof INTERESTS)[number];

export const volunteerSchema = z.object({
  kind: z.literal("volunteer"),
  name,
  email,
  interest: z.enum(INTERESTS),
  message: message.optional(),
  ...extras,
  ...common,
});

/**
 * The rules that span fields. They sit on the union because zod's
 * discriminatedUnion only accepts plain objects as members.
 */
export const submissionSchema = z
  .discriminatedUnion("kind", [
    contactSchema,
    donationEnquirySchema,
    newsletterSchema,
    volunteerSchema,
  ])
  .superRefine((value, ctx) => {
    if (value.kind !== "donation-enquiry") return;
    if ((value.giftType ?? "cash") === "cash" && value.amount === undefined) {
      ctx.addIssue({ code: "custom", path: ["amount"], message: "Enter the amount in cedis" });
    }
    if (value.giftType === "items" && !value.items) {
      ctx.addIssue({
        code: "custom",
        path: ["items"],
        message: "Tell us what you would like to give",
      });
    }
  });

export type Submission = z.infer<typeof submissionSchema>;
export type SubmissionKind = Submission["kind"];

/** What the server function returns to the form. */
export type SubmissionResult =
  | { ok: true; reference: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const KIND_LABELS: Record<SubmissionKind, string> = {
  contact: "Contact message",
  "donation-enquiry": "Donation enquiry",
  newsletter: "Newsletter signup",
  volunteer: "Volunteer / partner interest",
};

/** How each interest reads to a person, in forms, emails and the inbox. */
export const INTEREST_LABELS: Record<Interest, string> = {
  volunteer: "Volunteering",
  partner: "Partnership",
  fundraise: "Fundraising",
  workshops: "Workshop",
};

export function kindLabel(kind: SubmissionKind): string {
  return KIND_LABELS[kind];
}

/**
 * A stored timestamp as a person reads it. D1 writes these without a zone; they
 * are UTC, so the `Z` is added when it is missing rather than letting the
 * browser read them as local time and shift every row by the offset.
 */
export function formatWhen(value: string): string {
  const date = new Date(value.endsWith("Z") ? value : `${value}Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
