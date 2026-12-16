import Link from "next/link";

/** Thermal-block button classes. One action style; hover inverts to stock. */
export const buttonClass =
  "bg-thermal text-stock hover:bg-stock hover:text-thermal border-thermal inline-flex min-h-11 items-center justify-center gap-2 border-[3px] px-5 font-semibold transition-colors duration-100 disabled:opacity-60";

export const quietButtonClass =
  "border-thermal text-thermal hover:bg-thermal hover:text-stock inline-flex min-h-11 items-center justify-center gap-2 border-[3px] px-4 text-sm font-semibold transition-colors duration-100";

export const fieldClass =
  "bg-stock text-thermal border-thermal placeholder:text-muted w-full border-[3px] px-3 py-2.5 aria-[invalid=true]:border-signal";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="font-stencil inline-flex min-h-11 items-center text-2xl font-extrabold tracking-[0.12em]"
    >
      PATCHNOTE
    </Link>
  );
}

export function Arrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}
