import { cn } from "@/lib/utils";

// =========================
// TEXT FIELDS
// =========================
// Outlined boxes whose label rests inside and slides up into the border once the field is in use
// (focused or filled). CSS only, so they work on server and client pages alike.
// The input comes first and the label after it, so the label can follow the input's state (peer).

type Common = {
  id: string;
  label: string;
  help?: string;
  error?: string;
  className?: string;
};

// The box: 56 px tall, white, orange when focused, red when wrong.
// A hint placeholder shows only while typing, so it never sits under the resting label.
const box =
  "peer w-full rounded-lg border border-input bg-card px-3 text-base outline-none transition-colors placeholder:text-transparent focus:border-primary focus:placeholder:text-muted-foreground/60 aria-invalid:border-destructive disabled:opacity-50";

// The label: on the border by default, back inside while the field is empty and not focused.
// bg-notch hides the border line behind the label without painting over the page.
export const floatLabel =
  "pointer-events-none absolute left-2 top-0 max-w-[calc(100%-1.5rem)] origin-left -translate-y-1/2 scale-80 truncate bg-notch px-1 text-base text-muted-foreground transition-[top,left,scale,translate,color] duration-200 ease-out motion-reduce:transition-none peer-focus:top-0 peer-focus:scale-80 peer-focus:text-primary peer-aria-invalid:text-destructive";
const resting = "peer-placeholder-shown:top-1/2 peer-placeholder-shown:scale-100";
const restingTop = "peer-placeholder-shown:top-7 peer-placeholder-shown:scale-100";

export function TextField({
  id,
  label,
  help,
  error,
  className,
  prefix,
  suffix,
  placeholder,
  ...input
}: Common & { prefix?: string; suffix?: string } & Omit<React.ComponentProps<"input">, "id" | "prefix">) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="relative">
        <input
          id={id}
          placeholder={placeholder || " "}
          aria-invalid={!!error || input["aria-invalid"] || undefined}
          aria-describedby={error || help ? `${id}-msg` : undefined}
          className={cn(box, "h-14", prefix && "pl-7", suffix && "pr-16")}
          {...input}
        />
        <label htmlFor={id} className={cn(floatLabel, resting)}>
          {label}
        </label>
        {/* the prefix ("$") shows once the field is in use, so an empty optional field stays quiet */}
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-muted-foreground transition-opacity peer-placeholder-shown:opacity-0 peer-focus:opacity-100">
            {prefix}
          </span>
        )}
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{suffix}</span>}
      </div>
      <FieldMessage id={id} help={help} error={error} />
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  help,
  error,
  className,
  placeholder,
  rows = 3,
  ...textarea
}: Common & Omit<React.ComponentProps<"textarea">, "id">) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="relative">
        <textarea
          id={id}
          rows={rows}
          placeholder={placeholder || " "}
          aria-invalid={!!error || undefined}
          aria-describedby={error || help ? `${id}-msg` : undefined}
          className={cn(box, "block min-h-28 resize-none py-4 leading-relaxed")}
          {...textarea}
        />
        <label htmlFor={id} className={cn(floatLabel, restingTop)}>
          {label}
        </label>
      </div>
      <FieldMessage id={id} help={help} error={error} />
    </div>
  );
}

// A native list with the label always on the border (a list always shows a value)
export function SelectField({ id, label, help, error, className, children, ...select }: Common & Omit<React.ComponentProps<"select">, "id">) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={!!error || undefined}
          aria-describedby={error || help ? `${id}-msg` : undefined}
          className={cn(box, "h-14 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 256 256%22><path fill=%22%23737373%22 d=%22M213.66 101.66l-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z%22/></svg>')] bg-[length:1rem] bg-[right_0.75rem_center] bg-no-repeat pr-9")}
          {...select}
        >
          {children}
        </select>
        <label htmlFor={id} className={floatLabel}>
          {label}
        </label>
      </div>
      <FieldMessage id={id} help={help} error={error} />
    </div>
  );
}

// Help under the field, or the error in its place. Linked with aria-describedby.
export function FieldMessage({ id, help, error }: { id: string; help?: string; error?: string }) {
  if (!error && !help) return null;
  return (
    <p
      key={error ? "error" : "help"}
      id={`${id}-msg`}
      role={error ? "alert" : undefined}
      className={cn("px-1", error ? "text-sm text-destructive motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1" : "text-xs text-muted-foreground")}
    >
      {error || help}
    </p>
  );
}
