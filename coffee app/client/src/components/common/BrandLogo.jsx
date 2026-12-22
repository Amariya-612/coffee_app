export const BunaIcon = ({ className = 'w-9 h-9', color = 'currentColor' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Rising aroma steam curls */}
    <path
      d="M22 18C20 13 24 10 22 6"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M32 16C30 10 35 7 33 3"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M42 18C40 13 44 10 42 6"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Coffee cup body */}
    <path
      d="M12 24H46V37C46 46.3888 38.3888 54 29 54C19.6112 54 12 46.3888 12 37V24Z"
      fill={color}
    />
    {/* Handle */}
    <path
      d="M46 28H50C54.4183 28 58 31.5817 58 36C58 40.4183 54.4183 44 50 44H44.5"
      stroke={color}
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    {/* Coffee bean accent carved inside cup */}
    <ellipse
      cx="29"
      cy="38.5"
      rx="5.5"
      ry="8"
      transform="rotate(-24 29 38.5)"
      fill="#F8F2E8"
      fillOpacity="0.22"
    />
    <path
      d="M26 32.5C28.5 36.5 28.5 40 31.8 44.2"
      stroke="#2B1712"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeOpacity="0.35"
    />
    {/* Saucer */}
    <path
      d="M9 56.5H49"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

export const BrandLogo = ({ variant = 'dark', size = 'md', showTagline = false }) => {
  const isLight = variant === 'light';
  const iconSize = size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const textSize =
    size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-lg' : 'text-xl sm:text-2xl';
  const iconColor = isLight ? '#E3C382' : '#2B1712';
  const textColor = isLight ? 'text-cream' : 'text-espresso';

  return (
    <div className={`inline-flex items-center ${size === 'lg' ? 'flex-col gap-2' : 'gap-2.5'}`}>
      <BunaIcon className={iconSize} color={iconColor} />
      <div className={size === 'lg' ? 'text-center' : 'leading-tight'}>
        <span className={`font-serif font-bold tracking-tight block ${textSize} ${textColor}`}>
          Buna Coffee
        </span>
        {showTagline && (
          <span
            className={`text-[11px] tracking-wide block ${
              isLight ? 'text-cream/75' : 'text-muted'
            }`}
          >
            Authentic Ethiopian Coffee
          </span>
        )}
      </div>
    </div>
  );
};
