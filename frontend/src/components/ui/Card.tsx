import type { PropsWithChildren } from "react";

export default function Card({
  children,
  className = "",
}: PropsWithChildren<{
  className?: string;
}>) {
  return (
    <div
      className={`rounded-[16px] border border-[rgba(0,212,170,0.1)] bg-[rgba(13,21,38,0.8)] backdrop-blur-[10px] hover:border-[rgba(0,212,170,0.3)] hover:shadow-[0_0_20px_rgba(0,212,170,0.05)] hover:-translate-y-[2px] transition-all duration-300 ease-in-out ${className}`}
    >
      {children}
    </div>
  );
}

