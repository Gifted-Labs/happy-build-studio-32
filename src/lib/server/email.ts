import { bindings } from "./env";
import { INTEREST_LABELS, kindLabel, type Submission } from "../submissions";

/** What the handler knows beyond the submission itself. */
type Context = { projectTitle?: string; details?: Record<string, string> | null };

const RESEND_ENDPOINT = "https://api.resend.com/emails";

type SendArgs = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
};

/** Escape untrusted values before they land in an email body. */
function line(label: string, value: string | number | undefined): string {
  if (value === undefined || value === "") return "";
  return `${label}: ${value}\n`;
}

async function send({ to, subject, text, replyTo }: SendArgs): Promise<void> {
  const apiKey = bindings.RESEND_API_KEY;
  const from = bindings.RESEND_FROM;

  if (!apiKey || !from) {
    throw new Error("RESEND_API_KEY and RESEND_FROM must both be configured.");
  }

  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Resend responded ${response.status}: ${detail.slice(0, 300)}`);
  }
}

/** Plain-text summary of a submission, for the internal notification. */
function summarise(submission: Submission, reference: string, context: Context): string {
  const parts = [
    `${kindLabel(submission.kind)}`,
    `Reference: ${reference}`,
    "",
    line("Email", submission.email),
  ];

  if ("name" in submission) parts.push(line("Name", submission.name));
  if ("phone" in submission) parts.push(line("Phone", submission.phone));
  if (context.projectTitle) parts.push(line("Project", context.projectTitle));
  if ("subject" in submission) parts.push(line("Subject", submission.subject));
  if ("amount" in submission && submission.amount !== undefined) {
    parts.push(line("Amount", `GH₵${submission.amount}`));
  }
  if ("interest" in submission) parts.push(line("Interest", INTEREST_LABELS[submission.interest]));
  for (const [label, value] of Object.entries(context.details ?? {})) {
    parts.push(line(label, value));
  }
  if ("message" in submission && submission.message) {
    parts.push("", "Message:", submission.message);
  }

  return parts.filter(Boolean).join("").trimEnd();
}

/**
 * Tell the foundation a submission arrived. Reply-to is set to the sender so
 * staff can answer straight from their inbox.
 */
export async function sendNotification(
  submission: Submission,
  reference: string,
  context: Context = {},
): Promise<void> {
  const to = bindings.NOTIFY_EMAIL;
  if (!to) throw new Error("NOTIFY_EMAIL is not configured.");

  await send({
    to,
    subject: `[${kindLabel(submission.kind)}]${context.projectTitle ? ` ${context.projectTitle}` : ""} ${reference}`,
    text: summarise(submission, reference, context),
    replyTo: submission.email,
  });
}

const ACKNOWLEDGEMENTS: Record<Submission["kind"], { subject: string; body: string }> = {
  contact: {
    subject: "Thank you for reaching out to Life Story Foundation",
    body: "Thank you for getting in touch with the Life Story Charitable Foundation. We have received your message, and a member of our team will reach out to you shortly to assist you with any information you need.",
  },
  "donation-enquiry": {
    subject: "Thank you for choosing to support Life Story Foundation",
    body: "Thank you for your kindness in choosing to support the Life Story Charitable Foundation. We have received your enquiry, and a member of our team will reach out to you shortly to assist you with anything you need to complete your gift.",
  },
  newsletter: {
    subject: "You are on the list",
    body: "Thank you for subscribing. You will now receive project milestones, community stories, and opportunities to get involved.",
  },
  volunteer: {
    subject: "Thank you for offering to stand with Life Story Foundation",
    body: "Thank you for offering your time and skills to the Life Story Charitable Foundation. We have received your details, and a member of our team will reach out to you shortly to talk through how you would like to help and to answer any questions you have.",
  },
};

/** Partners and workshop sign-ups share the volunteer form but not its wording. */
const INTEREST_ACKNOWLEDGEMENTS: Partial<
  Record<"partner" | "workshops", { subject: string; body: string }>
> = {
  partner: {
    subject: "Thank you for your interest in partnering with Life Story Foundation",
    body: "Thank you for considering a partnership with the Life Story Charitable Foundation. We have received your organisation's details, and a member of our team will reach out to you shortly to talk through how we could work together.",
  },
  workshops: {
    subject: "Thank you for registering for a Life Story Foundation workshop",
    body: "Thank you for your interest in our workshops. We have received your registration, and a member of our team will be in touch with the dates, venue and anything you need to prepare.",
  },
};

/** Acknowledge receipt to the person who submitted the form. */
export async function sendAcknowledgement(
  submission: Submission,
  reference: string,
  context: Context = {},
): Promise<void> {
  const { subject, body } =
    (submission.kind === "volunteer" &&
      (submission.interest === "partner" || submission.interest === "workshops") &&
      INTEREST_ACKNOWLEDGEMENTS[submission.interest]) ||
    ACKNOWLEDGEMENTS[submission.kind];

  await send({
    to: submission.email,
    subject,
    text: [
      "name" in submission ? `Dear ${submission.name},` : "Hello,",
      body,
      context.projectTitle
        ? `Your support has been recorded against our upcoming project, ${context.projectTitle}.`
        : "",
      `Your reference is ${reference}. Please quote it if you contact us before then.`,
      "If your matter is urgent, you can reply to this email or reach us on WhatsApp at +233 54 576 5993.",
      "Warm regards,\nThe Life Story Foundation Team\nGive Today, Make a Better Tomorrow!",
    ]
      .filter(Boolean)
      .join("\n\n"),
    replyTo: bindings.NOTIFY_EMAIL,
  });
}
