import { useId, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ImageOff,
  ImagePlus,
  Plus,
  Star,
  Trash2,
} from "lucide-react";

import { thumbnail } from "../../lib/admin-format";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";
import { UploadButton } from "./upload";

/**
 * Form controls for the admin editors.
 *
 * Built on the project's own input components so every field in the editor
 * shares one focus ring, one border and one disabled state. Photographs are
 * shown as photographs: an editor recognises a picture, not its storage key, so
 * the key is tucked behind the image rather than standing in for it.
 */

const INPUT = "h-10 rounded-lg border-slate-200 bg-white shadow-none focus-visible:ring-primary/30";
const TEXTAREA = "rounded-lg border-slate-200 bg-white leading-relaxed shadow-none";

export function Field({
  label,
  hint,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-[13px] font-semibold text-slate-700">
        {label}
      </Label>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = "text",
  disabled = false,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  type?: "text" | "date" | "url";
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id} className={className}>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={cn(INPUT, disabled && "bg-slate-50 text-slate-500")}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  hint,
  rows = 4,
  placeholder,
  className,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  rows?: number;
  placeholder?: string;
  className?: string;
  /** Shows a running count against it; the server enforces the real limit. */
  maxLength?: number;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id} className={className}>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={TEXTAREA}
      />
      {maxLength ? (
        <p
          className={cn(
            "text-right text-[11px] tabular-nums",
            value.length > maxLength ? "font-semibold text-destructive" : "text-slate-400",
          )}
        >
          {value.length} / {maxLength}
        </p>
      ) : null}
    </Field>
  );
}

/**
 * Publishing is a switch rather than a checkbox: it is the one control on the
 * page that changes what the public sees, and it should read as a state that is
 * on or off rather than an item that is ticked.
 */
export function PublishSwitch({
  checked,
  onChange,
  onLabel,
  offLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  onLabel: string;
  offLabel: string;
}) {
  const id = useId();
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl p-3.5 ring-1 ring-inset transition-colors",
        checked ? "bg-emerald-50/70 ring-emerald-200" : "bg-slate-50 ring-slate-200",
      )}
    >
      <Switch id={id} checked={checked} onCheckedChange={onChange} className="mt-0.5" />
      <div className="min-w-0">
        <Label htmlFor={id} className="text-sm font-semibold text-slate-800">
          {checked ? "Published" : "Draft"}
        </Label>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
          {checked ? onLabel : offLabel}
        </p>
      </div>
    </div>
  );
}

/** A photograph as it will actually be served, or a placeholder saying there is none. */
function Photo({ src, width, className }: { src: string; width: number; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  const url = thumbnail(src, width);

  if (!url || broken === url) {
    return (
      <div className={cn("grid place-items-center bg-slate-100 text-slate-400", className)}>
        <span className="flex flex-col items-center gap-1.5 text-xs">
          <ImageOff className="size-5" aria-hidden />
          {url ? "Not found" : "No photograph"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      decoding="async"
      className={cn("bg-slate-100 object-cover", className)}
      // A wrong reference should read as wrong, not as an empty box.
      onError={() => setBroken(url)}
    />
  );
}

/**
 * One photograph slot — the main or supporting image of a page. The picture is
 * the control; its storage key is there for the rare case of pointing at a
 * photograph already in the bucket.
 */
export function ImageField({
  label,
  hint,
  value,
  onChange,
  uploadPrefix,
  aspect = "aspect-[16/10]",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  uploadPrefix: string;
  aspect?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint}>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <Photo src={value} width={720} className={cn("w-full", aspect)} />
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 p-2.5">
          <UploadButton
            prefix={uploadPrefix}
            label={value ? "Replace" : "Upload photograph"}
            onUploaded={onChange}
          />
          {value ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange("")}
              className="text-slate-500 hover:text-destructive"
            >
              Remove
            </Button>
          ) : null}
        </div>
        <details className="group border-t border-slate-100">
          <summary className="cursor-pointer list-none px-3 py-2 text-[11px] font-medium text-slate-400 hover:text-slate-600">
            <span className="group-open:hidden">Show file reference</span>
            <span className="hidden group-open:inline">Hide file reference</span>
          </summary>
          <div className="px-3 pb-3">
            <Input
              id={id}
              aria-label={`${label} file reference`}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              className={cn(INPUT, "h-9 font-mono text-xs")}
            />
          </div>
        </details>
      </div>
    </Field>
  );
}

export type GalleryPhoto = { id: string; src: string; alt: string };

/**
 * The gallery as the page shows it: a grid of photographs, in order. Each tile
 * moves, leaves, or becomes the page's main photograph in one click, and carries
 * its description for screen readers directly beneath it.
 */
export function GalleryEditor({
  value,
  onChange,
  uploadPrefix,
  onMakeMain,
  mainImage,
}: {
  value: GalleryPhoto[];
  onChange: (next: GalleryPhoto[]) => void;
  uploadPrefix: string;
  onMakeMain?: (src: string) => void;
  mainImage?: string;
}) {
  const undescribed = value.filter((photo) => photo.src && !photo.alt.trim()).length;

  const update = (index: number, patch: Partial<GalleryPhoto>) =>
    onChange(value.map((photo, i) => (i === index ? { ...photo, ...patch } : photo)));

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[13px] font-semibold text-slate-700">
            Gallery
            <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-500">
              {value.length}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Shown as a grid on the project page, in this order.
            {undescribed > 0
              ? ` ${undescribed} ${undescribed === 1 ? "photograph has" : "photographs have"} no description yet.`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange([...value, { id: "", src: "", alt: "" }])}
            className="text-slate-600"
          >
            <Plus aria-hidden />
            Add by reference
          </Button>
          <UploadButton
            prefix={uploadPrefix}
            label="Upload photographs"
            multiple
            primary
            onUploaded={(key) => onChange([...value, { id: "", src: key, alt: "" }])}
          />
        </div>
      </div>

      {value.length === 0 ? (
        <div className="mt-4 grid place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-12 text-center">
          <ImagePlus className="size-6 text-slate-400" aria-hidden />
          <p className="mt-2 text-sm font-medium text-slate-600">No photographs yet</p>
          <p className="mt-0.5 text-xs text-slate-500">Upload a few to build the gallery.</p>
        </div>
      ) : (
        <ol className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {value.map((photo, index) => {
            const isMain = Boolean(mainImage && photo.src === mainImage);
            return (
              <li
                key={`${photo.id || "new"}-${index}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="relative">
                  <Photo src={photo.src} width={400} className="aspect-[4/3] w-full" />
                  <span className="absolute left-2 top-2 rounded-md bg-navy-900/75 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur">
                    {index + 1}
                  </span>
                  {isMain ? (
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-brand-mint px-1.5 py-0.5 text-[11px] font-semibold text-navy-900">
                      <Star className="size-3 fill-current" aria-hidden />
                      Main photo
                    </span>
                  ) : null}
                  <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                    {[
                      {
                        icon: ArrowLeft,
                        label: "Move earlier",
                        onClick: () => move(index, -1),
                        disabled: index === 0,
                      },
                      {
                        icon: ArrowRight,
                        label: "Move later",
                        onClick: () => move(index, 1),
                        disabled: index === value.length - 1,
                      },
                      ...(onMakeMain && photo.src && !isMain
                        ? [
                            {
                              icon: Star,
                              label: "Make main photo",
                              onClick: () => onMakeMain(photo.src),
                              disabled: false,
                            },
                          ]
                        : []),
                      {
                        icon: Trash2,
                        label: "Remove from gallery",
                        onClick: () => onChange(value.filter((_, i) => i !== index)),
                        disabled: false,
                        danger: true,
                      },
                    ].map(({ icon: Icon, label, onClick, disabled, danger }) => (
                      <button
                        key={label}
                        type="button"
                        title={label}
                        aria-label={`${label}: photograph ${index + 1}`}
                        onClick={onClick}
                        disabled={disabled}
                        className={cn(
                          "grid size-7 place-items-center rounded-md bg-white/95 text-slate-700 shadow-sm transition-colors disabled:opacity-40",
                          danger
                            ? "hover:bg-red-50 hover:text-destructive"
                            : "hover:bg-white hover:text-navy-900",
                        )}
                      >
                        <Icon className="size-3.5" aria-hidden />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-2.5">
                  {photo.src ? null : (
                    <Input
                      value={photo.src}
                      autoFocus
                      placeholder="projects/…/photo.jpg"
                      aria-label={`File reference for photograph ${index + 1}`}
                      onChange={(event) => update(index, { src: event.target.value })}
                      className={cn(INPUT, "h-8 font-mono text-xs")}
                    />
                  )}
                  <Textarea
                    rows={3}
                    value={photo.alt}
                    placeholder="Describe this photograph…"
                    aria-label={`Description of photograph ${index + 1}`}
                    onChange={(event) => update(index, { alt: event.target.value })}
                    className={cn(
                      TEXTAREA,
                      "min-h-0 flex-1 resize-none border-transparent bg-slate-50 px-2.5 py-2 text-xs focus-visible:border-slate-200 focus-visible:bg-white",
                    )}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-3 text-xs text-slate-500">
        JPEG or PNG, up to 20 MB each. Location data is removed from every photograph before it is
        stored. iPhone photos saved as HEIC have to be exported as JPEG first.
      </p>
    </div>
  );
}

export type RepeaterColumn<T> = {
  key: Extract<keyof T, string>;
  label: string;
  placeholder?: string;
  textarea?: boolean;
  /** Width class for this column; defaults to an equal share. */
  width?: string;
};

/**
 * An editor for a list of same-shaped records — figures, steps, questions. Order
 * matters in all of them (it is the order the page renders), so moving a row is
 * a first-class action rather than something to achieve by retyping.
 */
export function Repeater<T extends Record<string, string>>({
  label,
  hint,
  value,
  onChange,
  columns,
  empty,
  addLabel,
}: {
  label?: string;
  hint?: string;
  value: T[];
  onChange: (next: T[]) => void;
  columns: Array<RepeaterColumn<T>>;
  empty: T;
  addLabel: string;
}) {
  const update = (index: number, key: Extract<keyof T, string>, next: string) => {
    onChange(value.map((row, i) => (i === index ? { ...row, [key]: next } : row)));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const noun = label ?? addLabel.replace(/^Add (a |an )?/i, "");

  return (
    <div>
      {label ? <p className="text-[13px] font-semibold text-slate-700">{label}</p> : null}
      {hint ? <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{hint}</p> : null}

      <ol className={cn("space-y-3", (label || hint) && "mt-3")}>
        {value.map((row, index) => (
          <li
            key={index}
            className="group relative rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors focus-within:border-slate-300 focus-within:bg-white"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-white text-[11px] font-semibold tabular-nums text-slate-500 ring-1 ring-slate-200">
                {index + 1}
              </span>
              <div className="flex items-center gap-0.5">
                {[
                  {
                    icon: ArrowUp,
                    label: "Move up",
                    onClick: () => move(index, -1),
                    disabled: index === 0,
                  },
                  {
                    icon: ArrowDown,
                    label: "Move down",
                    onClick: () => move(index, 1),
                    disabled: index === value.length - 1,
                  },
                ].map(({ icon: Icon, label: action, onClick, disabled }) => (
                  <button
                    key={action}
                    type="button"
                    onClick={onClick}
                    disabled={disabled}
                    title={action}
                    aria-label={`${action}: ${noun} ${index + 1}`}
                    className="grid size-7 place-items-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <Icon className="size-3.5" aria-hidden />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                  title="Remove"
                  aria-label={`Remove ${noun} ${index + 1}`}
                  className="grid size-7 place-items-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {columns.map((column) => (
                <label
                  key={column.key}
                  className={cn("block space-y-1", column.width ?? "min-w-[12rem] flex-1")}
                >
                  <span className="text-xs font-medium text-slate-500">{column.label}</span>
                  {column.textarea ? (
                    <Textarea
                      rows={2}
                      value={row[column.key]}
                      placeholder={column.placeholder}
                      onChange={(event) => update(index, column.key, event.target.value)}
                      className={TEXTAREA}
                    />
                  ) : (
                    <Input
                      type="text"
                      value={row[column.key]}
                      placeholder={column.placeholder}
                      onChange={(event) => update(index, column.key, event.target.value)}
                      className={INPUT}
                    />
                  )}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={() => onChange([...value, { ...empty }])}
        className={cn(
          "flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-medium text-slate-500 transition-colors hover:border-primary/50 hover:bg-primary/[0.03] hover:text-primary",
          value.length > 0 && "mt-3",
        )}
      >
        <Plus className="size-4" aria-hidden />
        {addLabel}
      </button>
    </div>
  );
}
