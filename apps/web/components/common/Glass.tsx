import Image from 'next/image';
import { cn } from '@/lib/utils';

/** Our own 3D renders in public/glass, with a transparent background. */
const SIZES = {
  loop: [1600, 900],
  wave: [1920, 800],
  plane: [1000, 1000],
  drop1: [640, 640],
  drop2: [640, 640],
  drop3: [520, 520],
  // Titles in glass letters. Put the same words next to them for screen readers.
  'log-in': [1381, 560],
  'new-account': [2271, 300],
  'title-board': [643, 240],
  'title-calendar': [975, 240],
  'title-dashboard': [1163, 240],
  'title-find-jobs': [890, 240],
  'title-resume': [801, 240],
  'title-settings': [841, 240],
  'title-add-job': [804, 240],
  'title-edit-job': [757, 240],
} as const;

interface GlassProps {
  shape: keyof typeof SIZES;
  className?: string;
  /** For the picture that is visible first. */
  priority?: boolean;
}

/** Decoration only, so screen readers skip it. */
export function Glass({ shape, className, priority }: GlassProps) {
  const [width, height] = SIZES[shape];
  return (
    <Image
      src={`/glass/${shape}.webp`}
      alt=""
      width={width}
      height={height}
      priority={priority}
      // The files are already small, and this saves the free image quota.
      unoptimized
      draggable={false}
      className={cn('pointer-events-none select-none', className)}
    />
  );
}
