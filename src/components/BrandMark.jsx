import { memo } from 'react';

// Minimal monochrome mark shared by the header, favicon and PWA icons.
export const BrandMark = memo(function BrandMark({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="136"
        y="172"
        width="240"
        height="168"
        rx="46"
        fill="none"
        stroke="currentColor"
        strokeWidth="24"
      />
      <path
        d="M376 222h-62a34 34 0 0 0 0 68h62"
        fill="none"
        stroke="currentColor"
        strokeWidth="24"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="326" cy="256" r="13" fill="currentColor" />
    </svg>
  );
});
