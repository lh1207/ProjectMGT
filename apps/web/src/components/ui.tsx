import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  PropsWithChildren,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { AlertIcon } from "./Icons";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "accent" | "ghost" | "subtle" | "danger";
  size?: "sm" | "md";
}) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors duration-150 active:translate-y-[0.5px] disabled:opacity-45 disabled:cursor-not-allowed disabled:active:translate-y-0";
  const sizes = {
    sm: "h-8 px-2.5 text-xs",
    md: "h-9 px-3.5 text-sm",
  } as const;
  const variants = {
    primary:
      "bg-ink text-surface hover:bg-[#2C2C28] border border-ink",
    accent:
      "bg-pine text-surface hover:bg-pine-hover border border-pine",
    ghost:
      "bg-surface text-ink border border-hairline-strong hover:bg-recessed/60 hover:border-ink/40",
    subtle:
      "bg-transparent text-ink-secondary border border-transparent hover:bg-recessed/70 hover:text-ink",
    danger:
      "bg-rust text-surface hover:bg-rust-hover border border-rust",
  } as const;
  return (
    <button
      className={cx(base, sizes[size], variants[variant], className)}
      {...props}
    />
  );
}

export function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx(
        "rounded-[10px] border border-hairline bg-surface",
        className,
      )}
      {...props}
    />
  );
}

export type Tone = "neutral" | "pine" | "cobalt" | "ochre" | "rust";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-recessed text-ink-secondary border-hairline",
  pine: "bg-pine-soft text-pine border-pine-border",
  cobalt: "bg-cobalt-soft text-cobalt border-cobalt-border",
  ochre: "bg-ochre-soft text-ochre border-ochre-border",
  rust: "bg-rust-soft text-rust border-rust-border",
};

export function StatusTag({
  children,
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: Tone;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium leading-4",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function Badge({
  children,
  color = "slate",
}: PropsWithChildren<{ color?: string }>) {
  const tone: Tone =
    color === "green" || color === "pine"
      ? "pine"
      : color === "blue" || color === "cobalt"
        ? "cobalt"
        : color === "amber" || color === "ochre"
          ? "ochre"
          : color === "red" || color === "rust"
            ? "rust"
            : "neutral";
  return (
    <StatusTag tone={tone} data-color={color}>
      {children}
    </StatusTag>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cx(
        "h-9 w-full rounded-md border border-hairline-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/80 transition-colors duration-150 hover:border-ink/40 focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/15",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cx(
        "h-9 rounded-md border border-hairline-strong bg-surface px-2.5 text-sm text-ink transition-colors duration-150 hover:border-ink/40 focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/15",
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-ink">
          {label}
        </label>
        {hint && <span className="text-xs text-ink-muted">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col gap-2.5 py-6"
    >
      <div className="h-3 w-40 rounded bg-recessed" />
      <div className="h-10 w-full rounded-[10px] bg-recessed/70" />
      <div className="h-10 w-5/6 rounded-[10px] bg-recessed/50" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-rust-border bg-rust-soft px-3 py-2 text-sm text-rust"
    >
      <AlertIcon size={16} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[10px] border border-dashed border-hairline-strong bg-surface/60 px-6 py-10 text-center">
      <p className="text-sm font-medium text-ink">{title}</p>
      {detail && (
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-secondary">
          {detail}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
