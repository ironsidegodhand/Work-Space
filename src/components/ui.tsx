import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
  variant?: ButtonVariant;
};

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brandDark",
  secondary: "border border-line bg-white text-ink hover:border-brand",
  ghost: "text-muted hover:bg-canvas",
};

export function Button({
  children,
  className,
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded-lg px-4 py-2.5 text-sm font-semibold",
        buttonVariants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-brandDark",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  copy,
}: {
  eyebrow?: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="max-w-2xl">
      {eyebrow && (
        <div className="mb-3 text-xs font-bold uppercase tracking-[.18em] text-brand">
          {eyebrow}
        </div>
      )}
      <h2 className="display text-3xl font-bold leading-tight md:text-4xl">
        {title}
      </h2>
      {copy && <p className="mt-4 text-[17px] leading-7 text-muted">{copy}</p>}
    </div>
  );
}
