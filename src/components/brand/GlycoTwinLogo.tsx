interface GlycoTwinLogoProps {
  variant?: 'on-light' | 'on-dark';
  size?: 'sm' | 'md';
}

export function GlycoTwinLogo({ variant = 'on-light', size = 'md' }: GlycoTwinLogoProps) {
  const isDark = variant === 'on-dark';
  const primaryStroke = isDark ? '#F8F5EE' : '#1B1917';
  const accentStroke = isDark ? '#E67D54' : '#C2552D';
  const wordmarkColor = isDark ? '#F8F5EE' : '#1B1917';
  const markSize = size === 'sm' ? 'h-6 w-7' : 'h-7 w-8';
  const textSize = size === 'sm' ? 'text-[17px]' : 'text-[19px]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 44 34"
        fill="none"
        className={markSize}
        aria-hidden="true"
      >
        <path
          d="M3 20.5C10.5 20.5 14 6.5 22 6.5C30 6.5 33.5 17.5 41 17.5"
          stroke={primaryStroke}
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <path
          d="M3 27.5C10.5 27.5 14.5 17 22 17C29.5 17 33.5 24 41 24"
          stroke={accentStroke}
          strokeWidth="3.1"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`${textSize} font-medium tracking-[-0.02em]`}
        style={{ color: wordmarkColor }}
      >
        GlycoTwin
      </span>
    </span>
  );
}
