import Link from "next/link";

type LogoProps = {
  href?: string;
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizes = {
  sm: { mark: 26, text: "text-[20px]" },
  md: { mark: 30, text: "text-[22px]" },
  lg: { mark: 34, text: "text-[24px]" },
};

export function LogoMark({ size = 30, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="9" fill="#18181b" />
      <path
        d="M16 6.4 24.6 10v6.3c0 5.1-3.7 9.2-8.6 10.5C11.1 25.5 7.4 21.4 7.4 16.3V10L16 6.4Z"
        fill="#ff4017"
      />
      <path
        d="M12.1 16.3 14.8 19l5.3-5.6"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({ href = "/", tone = "light", size = "md", className = "" }: LogoProps) {
  const scale = sizes[size];
  const content = (
    <>
      <LogoMark size={scale.mark} />
      <span className={`ss-wordmark ${scale.text} ${tone === "dark" ? "text-white" : "text-[#18181b]"}`}>
        ShipSafer
      </span>
    </>
  );

  const classes = `inline-flex items-center gap-2.5 no-underline ${className}`;

  if (!href) {
    return <span className={classes}>{content}</span>;
  }

  return (
    <Link href={href} className={classes} aria-label="ShipSafer home">
      {content}
    </Link>
  );
}
