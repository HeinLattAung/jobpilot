import { ArrowDown } from 'lucide-react';

const FEATURES = [
  {
    title: 'Match score',
    text: 'Paste the job description. Seconds later you see a score, the skills you have and the ones you miss.',
  },
  {
    title: 'Resume improver',
    text: 'See which lines of your resume to reword for this job, before and after, with the reason for each change.',
  },
  {
    title: 'Cover letter',
    text: 'Choose a tone and a length. The letter is written from your own resume, and you edit it before you send it.',
  },
  {
    title: 'Interview practice',
    text: 'Answer eight questions you are likely to get. Each answer gets a score and a better way to say it.',
  },
  {
    title: 'Application board',
    text: 'Drag every job from saved to offer. After a week without news, the card reminds you to follow up.',
  },
];

/** Opening one closes the others, because they share a name. */
export function FeatureList() {
  return (
    <div className="grid gap-3">
      {FEATURES.map(({ title, text }, index) => (
        <details
          key={title}
          name="features"
          open={index === 0}
          className="smooth group bg-frame-raised rounded-2xl"
        >
          <summary className="focus-visible:ring-ring flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-6 py-5 text-lg outline-none focus-visible:ring-2 [&::-webkit-details-marker]:hidden">
            {title}
            <ArrowDown
              className="text-frame-muted size-4 shrink-0 transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <p className="text-frame-muted max-w-prose px-6 pb-6 text-pretty">{text}</p>
        </details>
      ))}
    </div>
  );
}
