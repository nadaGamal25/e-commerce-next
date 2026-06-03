"use client";

interface StarRatingProps {
  rating: number;      // e.g. 4.3
  count?: number;      // number of reviews
  size?: "sm" | "md" | "lg";
  showCount?: boolean;
}

const sizes = {
  sm: "w-3 h-3",
  md: "w-4 h-4",
  lg: "w-5 h-5",
};

export default function StarRating({
  rating,
  count,
  size = "md",
  showCount = true,
}: StarRatingProps) {
  const stars = Array.from({ length: 5 }, (_, i) => {
    const filled = i + 1 <= Math.floor(rating);
    const partial = !filled && i < rating;
    const percent = partial ? Math.round((rating - Math.floor(rating)) * 100) : 0;
    return { filled, partial, percent };
  });

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {stars.map((star, i) => (
          <svg
            key={i}
            className={`${sizes[size]} flex-shrink-0`}
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            {star.partial ? (
              <defs>
                <linearGradient id={`partial-${i}-${rating}`}>
                  <stop offset={`${star.percent}%`} stopColor="#f59e0b" />
                  <stop offset={`${star.percent}%`} stopColor="#d1d5db" />
                </linearGradient>
              </defs>
            ) : null}
            <path
              d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
              fill={
                star.filled
                  ? "#f59e0b"
                  : star.partial
                  ? `url(#partial-${i}-${rating})`
                  : "#d1d5db"
              }
            />
          </svg>
        ))}
      </div>

      {showCount && (
        <span className="text-xs text-zinc-400 tabular-nums">
          {rating.toFixed(1)}
          {count !== undefined && (
            <span className="text-zinc-600 ml-1">({count.toLocaleString()})</span>
          )}
        </span>
      )}
    </div>
  );
}
