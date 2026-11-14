// Form pieces for the staff screens, sized for thumbs and readable outdoors.

const inputClass =
  "min-h-12 w-full rounded-xl border-2 border-line bg-warm px-4 text-lg focus:border-barn focus:outline-none";

export function TextField({
  label,
  hint,
  ...props
}: { label: string; hint?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-semibold">{label}</span>
      <input className={inputClass} {...props} />
      {hint && <span className="text-[15px] text-muted">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  ...props
}: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-semibold">{label}</span>
      <textarea className={`${inputClass} py-3`} rows={2} {...props} />
    </label>
  );
}

export function Checkbox({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-h-11 items-center gap-3 font-semibold">
      <input type="checkbox" className="size-6 accent-barn" {...props} />
      {label}
    </label>
  );
}

export function SubmitButton({
  children,
  variant = "solid",
}: {
  children: React.ReactNode;
  variant?: "solid" | "outline" | "danger";
}) {
  const styles = {
    solid: "bg-barn text-cream",
    outline: "border-2 border-barn text-barn",
    danger: "border-2 border-rust text-rust",
  }[variant];
  return (
    <button
      type="submit"
      className={`min-h-12 rounded-full px-6 font-semibold disabled:opacity-60 ${styles}`}
    >
      {children}
    </button>
  );
}
