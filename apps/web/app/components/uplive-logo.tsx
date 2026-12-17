type UpliveLogoProps = {
  className?: string;
  size?: number;
  showWordmark?: boolean;
  tone?: "day" | "night";
};

/** Brand mark: light-blue tile, upward arrow + life pulse. */
export function UpliveLogo({
  className = "",
  size = 28,
  showWordmark = true,
  tone = "day",
}: UpliveLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden={showWordmark ? true : undefined}
        role={showWordmark ? undefined : "img"}
        aria-label={showWordmark ? undefined : "upLive"}
      >
        <rect width="32" height="32" rx="9" fill="#8a6232" />
        <path
          d="M16 23.5V11.2M16 11.2l-4.2 4.2M16 11.2l4.2 4.2"
          stroke="#fff"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 18.2h3.2l1.4-2.8 1.8 4.4 1.4-2.8h3.2"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark ? (
        <span className={`font-serif text-[15px] font-semibold tracking-[0.08em] ${tone === "night" ? "text-[#f4efe4]" : "text-[#1c1915]"}`}>
          up<span className="text-[#8a6232]">Live</span>
        </span>
      ) : null}
    </span>
  );
}
