export function FishTankNasIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="10"
        y="9"
        width="28"
        height="30"
        rx="4"
        stroke="#42D9C8"
        strokeWidth="2"
        fill="rgba(66,217,200,0.09)"
      />
      <line
        x1="27"
        y1="9"
        x2="27"
        y2="39"
        stroke="#42D9C8"
        strokeWidth="1.5"
        opacity="0.65"
      />
      <rect x="14" y="14" width="9" height="4" rx="1" fill="rgba(66,217,200,0.28)" />
      <rect x="14" y="21" width="9" height="4" rx="1" fill="rgba(66,217,200,0.28)" />
      <rect x="14" y="28" width="9" height="4" rx="1" fill="rgba(66,217,200,0.28)" />
      <circle cx="32.5" cy="17" r="1.7" fill="#42D9C8" />
      <circle cx="32.5" cy="23" r="1.7" fill="#42D9C8" />
      <circle cx="32.5" cy="29" r="1.7" fill="#A8FFE8" />
    </svg>
  )
}
