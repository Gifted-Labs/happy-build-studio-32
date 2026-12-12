import { useState } from "react";
import { Icon } from "../landing/motion";

/**
 * The foundation's own payment details, as given by the owner. Both are registered
 * to Life Story Limited, so that is the name a donor's bank or MoMo app shows
 * before they confirm — the page says so, so the name does not alarm anyone.
 */
const ACCOUNT_NAME = "Life Story Limited";

const bank = {
  name: "Zenith Bank Ghana",
  accountNumber: "6011612938",
  swift: "ZEBLGHAC",
  address: "Life Story Homes, Street 87 Block H, Kumasi, Ghana",
};

const momo = {
  network: "MTN Mobile Money",
  // Copied in local form, which is what the MoMo menu asks for.
  number: "0597438801",
  display: "059 743 8801",
  international: "+233 59 743 8801",
};

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard is unavailable on insecure origins and some in-app browsers;
      // the value is still on screen to select by hand.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-border bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:border-primary hover:text-primary"
    >
      <Icon name={copied ? "check" : "content_copy"} className="text-[16px]" />
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

function DetailRow({
  label,
  value,
  copy,
  mono = false,
}: {
  label: string;
  value: string;
  /** The text placed on the clipboard; omit for rows not worth copying. */
  copy?: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-4 last:border-b-0">
      <div className="min-w-0">
        <dt className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
          {label}
        </dt>
        <dd
          className={`mt-1 text-navy-900 wrap-anywhere ${
            mono ? "font-display text-xl tracking-wider" : "font-semibold"
          }`}
        >
          {value}
        </dd>
      </div>
      {copy ? <CopyButton value={copy} label={label.toLowerCase()} /> : null}
    </div>
  );
}

/**
 * Header shared by both cards, with the provider's logo on the right. The logo is
 * decorative: the subtitle already names the provider in text.
 */
function CardHeader({
  logo,
  title,
  subtitle,
}: {
  logo: { src: string; width: number; height: number };
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h3 className="font-display text-h3 text-navy-900">{title}</h3>
        <p className="text-body-sm text-on-surface-variant">{subtitle}</p>
      </div>
      <img
        src={logo.src}
        alt=""
        width={logo.width}
        height={logo.height}
        className="h-12 w-auto shrink-0 object-contain"
      />
    </div>
  );
}

export function PaymentDetails({ amount }: { amount?: number }) {
  return (
    <div className="space-y-6">
      {amount ? (
        <p className="rounded-lg bg-brand-mint/20 px-5 py-4 text-body-sm font-semibold text-navy-900">
          Send <strong>GH₵{amount.toLocaleString("en-GH")}</strong> using either option below.
        </p>
      ) : null}

      <article className="rounded-lg bg-white p-6 shadow-sm md:p-8">
        <CardHeader
          logo={{ src: "/payments/zenith-bank.png", width: 151, height: 168 }}
          title="Bank transfer"
          subtitle={bank.name}
        />
        <dl className="mt-6">
          <DetailRow
            label="Account number"
            value={bank.accountNumber}
            copy={bank.accountNumber}
            mono
          />
          <DetailRow label="Account name" value={ACCOUNT_NAME} copy={ACCOUNT_NAME} />
          <DetailRow label="SWIFT / BIC" value={bank.swift} copy={bank.swift} mono />
          <DetailRow label="Address" value={bank.address} />
        </dl>
        <p className="mt-4 flex gap-2 text-body-sm text-on-surface-variant">
          <Icon name="public" className="text-[18px] text-primary" />
          Giving from outside Ghana? Use the SWIFT code with your bank's international transfer.
        </p>
      </article>

      <article className="rounded-lg bg-white p-6 shadow-sm md:p-8">
        <CardHeader
          logo={{ src: "/payments/mtn-momo.png", width: 377, height: 168 }}
          title="Mobile Money"
          subtitle={momo.network}
        />
        <dl className="mt-6">
          <DetailRow label="MoMo number" value={momo.display} copy={momo.number} mono />
          <DetailRow label="Account name" value={ACCOUNT_NAME} copy={ACCOUNT_NAME} />
        </dl>
        <ol className="mt-4 space-y-2 text-body-sm text-on-surface-variant">
          <li className="flex gap-2">
            <Icon name="dialpad" className="text-[18px] text-primary" />
            Dial *170# or open the MoMo app, and send to {momo.display}.
          </li>
          <li className="flex gap-2">
            <Icon name="verified_user" className="text-[18px] text-primary" />
            <span>
              Check the name shown is <strong className="text-navy-900">{ACCOUNT_NAME}</strong>{" "}
              before you approve.
            </span>
          </li>
          <li className="flex gap-2">
            <Icon name="public" className="text-[18px] text-primary" />
            From abroad, send to {momo.international}.
          </li>
        </ol>
      </article>

      <p className="flex gap-3 rounded-lg bg-navy-900 p-5 text-body-sm text-white/80">
        <Icon name="favorite" className="text-[20px] text-brand-mint" />
        <span>
          Sent a donation? Tell us on{" "}
          <a
            href="https://wa.me/233545765993"
            target="_blank"
            rel="noreferrer noopener"
            className="font-semibold text-brand-mint underline"
          >
            WhatsApp
          </a>{" "}
          or by{" "}
          <a
            href="mailto:admin@lifestorycharitablefoundation.com"
            className="font-semibold text-brand-mint underline"
          >
            email
          </a>{" "}
          so we can confirm it and thank you.
        </span>
      </p>
    </div>
  );
}
