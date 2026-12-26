import Link from 'next/link';

export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 text-ink hover:opacity-85 transition-opacity"
    >
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="4" fill="#14171A" />
        <path
          d="M8 11H19C21.7614 11 24 13.2386 24 16C24 18.7614 21.7614 21 19 21H11"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M13 17.5L9.5 21L13 24.5"
          stroke="#0F52BA"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="8" cy="11" r="2.2" fill="#C84B31" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-ink">
        Backtrack
      </span>
    </Link>
  );
}
