import { cn } from '@/lib/utils';

/** The brand's one decoration: a flight path climbing through the four stages of a job. */
export function FlightRoute({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 260"
      fill="none"
      className={cn('text-frame-accent', className)}
      aria-hidden
    >
      <path
        d="M-20 235 C 180 235, 250 190, 360 140 S 600 40, 830 25"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="2"
        strokeDasharray="2 9"
        strokeLinecap="round"
      />
      <path
        d="M-20 235 C 180 235, 250 190, 360 140 S 520 73, 640 50"
        pathLength={100}
        stroke="currentColor"
        strokeWidth="2.5"
        strokeDasharray="100 100"
        className="animate-draw [animation-duration:1.6s]"
      />
      {[
        [100, 226],
        [263, 187],
        [432, 109],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="5"
          className="fill-frame"
          stroke="currentColor"
          strokeWidth="2.5"
        />
      ))}
      {/* The paper plane from the logo, turned along the path. */}
      <g transform="translate(640 50) rotate(34) scale(1.5) translate(-14 -10)" fill="currentColor">
        <path d="M21.98 2.66a.5.5 0 0 0-.64-.63l-19 6.5a.5.5 0 0 0-.02.94l7.93 3.18a2 2 0 0 1 1.11 1.11l3.18 7.93a.5.5 0 0 0 .94-.03z" />
      </g>
    </svg>
  );
}
