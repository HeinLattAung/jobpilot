import { cn } from '@/lib/utils';

const ROWS = [
  ['React', 'TypeScript', 'PostgreSQL', 'Docker', 'GraphQL', 'Figma', 'Kubernetes', 'Python'],
  ['Node.js', 'AWS', 'Next.js', 'Go', 'Redis', 'Playwright', 'Terraform', 'Java'],
];

/** Skills as they stand in job descriptions. The second half of a row only makes the loop seamless. */
export function SkillMarquee() {
  return (
    <div className="grid gap-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]">
      {ROWS.map((skills, row) => (
        <div
          key={skills[0]}
          className={cn(
            'animate-marquee flex w-max hover:[animation-play-state:paused]',
            row === 1 && '[animation-direction:reverse]',
          )}
        >
          {[false, true].map((copy) => (
            <ul key={String(copy)} aria-hidden={copy} className="flex">
              {skills.map((skill) => (
                <li
                  key={skill}
                  className="edge-lit mr-5 grid h-28 w-48 place-items-center rounded-2xl text-xl text-white/85 md:w-56"
                >
                  {skill}
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </div>
  );
}
