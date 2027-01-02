interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 24, className }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14.5 2.4a3 3 0 0 1 3 0l9.3 5.4a3 3 0 0 1 1.5 2.6v11.2a3 3 0 0 1-1.5 2.6l-9.3 5.4a3 3 0 0 1-3 0l-9.3-5.4a3 3 0 0 1-1.5-2.6V10.4a3 3 0 0 1 1.5-2.6l9.3-5.4Z"
        fill="var(--accent)"
      />
      <path
        d="M5.5 16h6.3M20.2 16h6.3"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="4.2" stroke="#FFFFFF" strokeWidth="2.4" />
      <circle cx="16" cy="16" r="1.4" fill="#FFFFFF" />
    </svg>
  );
}
