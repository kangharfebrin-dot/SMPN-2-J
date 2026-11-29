import React from "react";

/**
 * Neutral institutional monogram emblem displayed only until the school's official logo is uploaded.
 */
export function SchoolEmblem({
  logoMediaId,
  schoolName,
  className = "h-10 w-10",
}: {
  logoMediaId?: string | null;
  schoolName: string;
  className?: string;
}) {
  if (logoMediaId) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/api/media/${logoMediaId}`}
        alt={`Logo resmi ${schoolName}`}
        className={`${className} rounded-lg object-contain`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${className} flex shrink-0 items-center justify-center rounded-lg bg-brand-700 text-white shadow-xs`}
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className="h-6 w-6"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M18 4L6 9.5V16.5C6 23.8 11.1 30.3 18 32C24.9 30.3 30 23.8 30 16.5V9.5L18 4Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M12 16.5H24M18 11.5V24.5"
          stroke="#E9BE58"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
