import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type Props = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "ghost";
  }
>;

export default function Button({ variant = "primary", className = "", ...props }: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition will-change-transform focus:outline-none focus:ring-2 focus:ring-accent/40 disabled:opacity-60";
  const styles =
    variant === "primary"
      ? "bg-gradient-to-r from-accent/90 to-emerald-400/80 text-slate-950 shadow-glow hover:scale-[1.02]"
      : variant === "secondary"
        ? "border border-white/10 bg-white/5 text-white hover:bg-white/8 hover:scale-[1.02]"
        : "text-white/80 hover:text-white hover:bg-white/5";
  return <button className={`${base} ${styles} ${className}`} {...props} />;
}

