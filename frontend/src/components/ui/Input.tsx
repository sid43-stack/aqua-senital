import type { InputHTMLAttributes } from "react";
import type React from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  left?: React.ReactNode;
  right?: React.ReactNode;
};

export default function Input({ left, right, className = "", ...props }: Props) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 backdrop-blur">
      {left ? <div className="text-white/60">{left}</div> : null}
      <input
        className={`w-full bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none ${className}`}
        {...props}
      />
      {right ? <div className="text-white/60">{right}</div> : null}
    </div>
  );
}

