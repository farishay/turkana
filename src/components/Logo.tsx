interface LogoProps {
  className?: string;
}
/** Crescent + star mark inspired by Turkish flag, wordmark "Türkana". */
export function Logo({ className }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <svg
        viewBox="0 0 48 48"
        width="32"
        height="32"
        className="text-crimson"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
        <path
          d="M30 24a10 10 0 1 1-7.5-9.7A8 8 0 1 0 30 24z"
          fill="currentColor"
        />
        <path
          d="M34 20l1.2 3.6h3.8l-3.1 2.2 1.2 3.6L34 27.2l-3.1 2.2 1.2-3.6-3.1-2.2h3.8z"
          fill="var(--bone)"
        />
      </svg>
      <div className="leading-none">
        <div className="font-display text-xl text-bone tracking-wide">Türkana</div>
        <div className="text-[9px] tracking-[0.3em] text-grit uppercase mt-0.5">
          Anatolian Journal
        </div>
      </div>
    </div>
  );
}
