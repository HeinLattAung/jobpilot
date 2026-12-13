import type { ResumeSuggestion } from '@jobpilot/shared';
import type { JobStatus, Length, Prisma, Tone } from '@prisma/client';

const RESUME = `Demo User
Full Stack Developer
Bangkok, Thailand

SUMMARY
Full stack developer with 3 years of experience building web applications with TypeScript, React and Node.js. Comfortable across the stack, from database design to responsive user interfaces.

EXPERIENCE
Full Stack Developer, Brightleaf Studio (2023 - present)
- Build customer dashboards with React, Next.js, TypeScript and Tailwind CSS.
- Designed REST APIs in NestJS with PostgreSQL and Prisma for a booking platform.
- Moved slow report generation to a background queue with Redis and BullMQ.
- Wrote unit and end-to-end tests with Jest and Playwright, run in GitHub Actions.

Junior Web Developer, Tidewater Digital (2021 - 2023)
- Built and maintained marketing sites and an online shop with React and Node.js (Express).
- Added product search and improved page speed on mobile.
- Worked with designers in Figma and with a remote team in English.

PROJECTS
Trailmap: a hiking route planner. Next.js, PostgreSQL, Mapbox. Deployed on Vercel.

SKILLS
TypeScript, JavaScript, React, Next.js, Node.js, NestJS, Express, PostgreSQL, Prisma, Redis, Tailwind CSS, Jest, Playwright, Git, GitHub Actions, Docker (basics), Figma

EDUCATION
BSc Information Technology, 2021

LANGUAGES
English (professional), Thai (conversational)`;

const DAY_MS = 86_400_000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);
/** A moment so many days from today, at an hour in UTC. */
const inDays = (days: number, hour = 0) =>
  new Date(Math.floor(Date.now() / DAY_MS + days) * DAY_MS + hour * 3_600_000);

interface SeedJob {
  company: string;
  title: string;
  location: string;
  salary?: string;
  description: string;
  notes?: string;
  /** Each step the job went through, oldest first, with its age in days. */
  steps: [JobStatus, number][];
  matchScore: number;
  required: string[];
  niceToHave: string[];
  matched: string[];
  missing: string[];
  tips: [string, string, string];
  letter?: { tone: Tone; length: Length; text: string };
  resumeSuggestions?: ResumeSuggestion[];
  questions?: Omit<Prisma.InterviewQuestionCreateWithoutJobInput, 'position'>[];
  /** Written when the content is written, so the dates are always around today. */
  tasks?: () => Prisma.TaskCreateWithoutJobInput[];
}

const JOBS: SeedJob[] = [
  {
    company: 'Northwind Labs',
    title: 'Full Stack Developer',
    location: 'Bangkok (hybrid)',
    salary: '60,000 - 80,000 THB',
    description: `Northwind Labs builds scheduling software for clinics. We are looking for a full stack developer to join a team of six.

What you will do
- Build features from database to user interface in our Next.js and NestJS codebase
- Design PostgreSQL schemas and write safe migrations
- Review code and help improve our test coverage

What we need
- 2+ years with React and TypeScript
- Experience with NestJS or another Node.js framework
- Good knowledge of PostgreSQL
- Experience with automated testing

Nice to have
- Docker
- Experience in healthcare software`,
    notes: 'Interview with the team lead went well. Second call is about system design.',
    tasks: () => [
      { kind: 'TODO', title: 'Read about their product', dueAt: inDays(-2), done: true },
      { kind: 'TODO', title: 'Practice the Redis and queue questions', dueAt: inDays(2) },
      { kind: 'INTERVIEW', title: 'Technical interview, video call', dueAt: inDays(3, 3) },
    ],
    steps: [
      ['SAVED', 24],
      ['APPLIED', 22],
      ['INTERVIEW', 6],
    ],
    matchScore: 91,
    required: ['React', 'TypeScript', 'NestJS', 'PostgreSQL', 'Automated testing'],
    niceToHave: ['Docker', 'Healthcare software'],
    matched: ['React', 'TypeScript', 'NestJS', 'PostgreSQL', 'Automated testing', 'Docker'],
    missing: [],
    tips: [
      'Open with the NestJS and PostgreSQL booking platform; it is close to clinic scheduling.',
      'Describe one database migration you planned and how you kept it safe.',
      'Mention your Jest and Playwright tests, because they want better coverage.',
    ],
    letter: {
      tone: 'FRIENDLY',
      length: 'SHORT',
      text: `Dear Northwind Labs team,

I would love to join you as a Full Stack Developer. At Brightleaf Studio I build customer dashboards with React, Next.js and TypeScript, and I designed the NestJS and PostgreSQL APIs behind a booking platform. Scheduling software for clinics sounds like a natural next step.

I also care about tests. I write unit and end-to-end tests with Jest and Playwright and run them in GitHub Actions, so I would enjoy helping you improve your coverage. I have not worked in healthcare yet, and I am keen to learn what clinics need.

Could we find time for a short call? I would be happy to walk you through the booking platform.

Kind regards,
Demo User`,
    },
    resumeSuggestions: [
      {
        original: 'Designed REST APIs in NestJS with PostgreSQL and Prisma for a booking platform.',
        improved:
          'Designed the REST APIs of a booking platform in NestJS, with PostgreSQL and Prisma, used by [number of customers or bookings].',
        reason:
          'They build scheduling software, so the booking platform should be the first thing they read.',
      },
      {
        original:
          'Wrote unit and end-to-end tests with Jest and Playwright, run in GitHub Actions.',
        improved:
          'Tested features with unit and end-to-end tests in Jest and Playwright, run automatically in GitHub Actions.',
        reason: 'The job asks for automated testing.',
      },
      {
        original: 'Build customer dashboards with React, Next.js, TypeScript and Tailwind CSS.',
        improved:
          'Build customer dashboards in TypeScript with React, Next.js and Tailwind CSS for [who uses them].',
        reason: 'React and TypeScript are the first requirements of this job.',
      },
    ],
    questions: [
      {
        kind: 'EXPERIENCE',
        text: 'Tell me about the booking platform you worked on. What was your part in it?',
        answers: {
          create: [
            {
              text: 'I made the API for a booking platform with NestJS and it worked well.',
              score: 5,
              strength:
                'You name a real project that is close to what we build, and the main tool.',
              improve:
                'Say what the API had to do and one decision you made. "It worked well" does not show your part.',
              example:
                'At Brightleaf Studio I designed the REST APIs for a booking platform. I used NestJS with PostgreSQL and Prisma, so my part went from the database schema to the endpoints. I also moved slow report generation to a background queue with Redis and BullMQ. I write unit and end-to-end tests with Jest and Playwright, and they run in GitHub Actions. Your scheduling software interests me because booking problems are close to it.',
              createdAt: daysAgo(2),
            },
          ],
        },
      },
      {
        kind: 'EXPERIENCE',
        text: 'You moved slow reports to a background queue. Why, and how did you do it?',
      },
      {
        kind: 'EXPERIENCE',
        text: 'How do you decide what to test with Jest and what to test with Playwright?',
      },
      {
        kind: 'TECHNICAL',
        text: 'How would you add a required column to a large PostgreSQL table without downtime?',
      },
      {
        kind: 'TECHNICAL',
        text: 'Two people book the same time slot at the same moment. How do you stop a double booking?',
      },
      {
        kind: 'TECHNICAL',
        text: 'When would you use a server component and when a client component in Next.js?',
      },
      {
        kind: 'GAP',
        text: 'You have not worked in healthcare yet. How would you learn what a clinic needs?',
      },
      {
        kind: 'GAP',
        text: 'Your resume says Docker basics. What can you do with it today, and what is missing?',
      },
    ],
  },
  {
    company: 'Harbor Pay',
    title: 'Backend Engineer (Node.js)',
    location: 'Remote (Asia)',
    salary: '2,500 - 3,500 USD',
    description: `Harbor Pay moves money for small online shops. Our backend team owns the payment API.

Responsibilities
- Design and run REST services in Node.js and TypeScript
- Build reliable background jobs and event processing
- Keep services fast and observable

Requirements
- Strong Node.js and TypeScript
- PostgreSQL and Redis in production
- Message queues such as Kafka or RabbitMQ
- AWS (ECS, RDS, SQS)

Nice to have
- Experience with payment systems
- Terraform`,
    tasks: () => [{ kind: 'TODO', title: 'Email the recruiter', dueAt: inDays(1) }],
    steps: [
      ['SAVED', 12],
      ['APPLIED', 10],
    ],
    matchScore: 68,
    required: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Kafka', 'AWS'],
    niceToHave: ['Payment systems', 'Terraform'],
    matched: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis'],
    missing: ['Kafka', 'AWS'],
    tips: [
      'Explain how your BullMQ queue handles retries and failures; it shows queue thinking.',
      'Be clear that you have not used Kafka, and name the queue you do know.',
      'Deploy a small project to AWS before the interview so you can talk about it.',
    ],
  },
  {
    company: 'Pixel Orchard',
    title: 'Frontend Developer (React)',
    location: 'Chiang Mai',
    salary: '45,000 - 60,000 THB',
    description: `Pixel Orchard is a product studio. We design and build web apps for travel companies.

You will
- Turn Figma designs into accessible, responsive React components
- Work in Next.js with TypeScript and Tailwind CSS
- Care about performance on slow mobile connections

You have
- 2+ years of React
- Solid CSS and TypeScript
- An eye for detail

A plus
- Framer Motion
- Storybook`,
    steps: [['APPLIED', 3]],
    matchScore: 87,
    required: ['React', 'Next.js', 'TypeScript', 'CSS', 'Figma'],
    niceToHave: ['Framer Motion', 'Storybook'],
    matched: ['React', 'Next.js', 'TypeScript', 'CSS', 'Figma'],
    missing: [],
    tips: [
      'Link to Trailmap; a travel product is a strong match for their clients.',
      'Talk about the mobile speed work you did at Tidewater Digital.',
      'Show one component you built from a Figma design, with its keyboard support.',
    ],
    letter: {
      tone: 'FORMAL',
      length: 'SHORT',
      text: `Dear Hiring Manager,

I am applying for the Frontend Developer position at Pixel Orchard. I have three years of experience with React and TypeScript, and I currently build customer dashboards with Next.js and Tailwind CSS at Brightleaf Studio.

In my previous role at Tidewater Digital I worked with designers in Figma and improved page speed on mobile devices. I also built Trailmap, a hiking route planner made with Next.js and Mapbox, which reflects my interest in travel products.

I have not yet used Storybook or Framer Motion professionally, and I would welcome the opportunity to learn them with your team.

I would be glad to discuss my work in an interview.

Yours faithfully,
Demo User`,
    },
  },
  {
    company: 'Quanta Grid',
    title: 'Software Engineer (Go)',
    location: 'Singapore',
    salary: '5,500 - 7,500 SGD',
    description: `Quanta Grid monitors solar farms across Southeast Asia. Our platform processes millions of sensor readings per hour.

What you will work on
- High-volume data services written in Go
- Deployments on Kubernetes in AWS
- Internal tools in React

Requirements
- 3+ years of backend development, at least 1 year with Go
- Kubernetes and AWS
- gRPC and distributed systems
- SQL

Nice to have
- Time-series databases
- React`,
    steps: [
      ['SAVED', 40],
      ['APPLIED', 38],
      ['REJECTED', 27],
    ],
    matchScore: 34,
    required: ['Go', 'Kubernetes', 'AWS', 'gRPC', 'Distributed systems', 'SQL'],
    niceToHave: ['Time-series databases', 'React'],
    matched: ['SQL', 'React'],
    missing: ['Go', 'Kubernetes', 'AWS', 'gRPC', 'Distributed systems'],
    tips: [
      'This role needs daily Go experience; consider roles where Go is optional first.',
      'Build one small Go service and publish it before applying to similar jobs.',
      'Lead with your SQL and React work, which covers their internal tools.',
    ],
  },
  {
    company: 'Lumen Learning',
    title: 'Full Stack Engineer',
    location: 'Remote',
    salary: '3,000 - 4,000 USD',
    description: `Lumen Learning helps teachers run online classes. We ship every week and talk to teachers often.

The role
- Own features from idea to release in React and Node.js
- Build real-time features for live classes
- Share responsibility for uptime

We are looking for
- 3+ years of full stack experience
- React, TypeScript and Node.js
- PostgreSQL
- WebSockets

Nice to have
- WebRTC
- AWS`,
    notes: 'Offer received. Reply by Friday. Ask about the equipment budget.',
    tasks: () => [
      { kind: 'INTERVIEW', title: 'Offer call with the manager', dueAt: inDays(6, 8) },
      { kind: 'TODO', title: 'List questions about the contract', dueAt: inDays(4) },
    ],
    steps: [
      ['SAVED', 44],
      ['APPLIED', 41],
      ['INTERVIEW', 30],
      ['OFFER', 2],
    ],
    matchScore: 79,
    required: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'WebSockets'],
    niceToHave: ['WebRTC', 'AWS'],
    matched: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    missing: ['WebSockets'],
    tips: [
      'Describe a feature you owned from idea to release at Brightleaf Studio.',
      'Say you have not built real-time features yet, and how you would start.',
      'Build a small WebSocket demo, such as a shared cursor, to discuss in the interview.',
    ],
  },
  {
    company: 'Saffron Commerce',
    title: 'Node.js Developer',
    location: 'Bangkok',
    salary: '55,000 - 75,000 THB',
    description: `Saffron Commerce runs online shops for Thai food brands.

Your work
- Maintain and extend our Node.js (Express) services
- Connect shipping and payment providers
- Improve our GraphQL API used by the mobile app

Requirements
- Node.js and Express
- GraphQL
- MongoDB or PostgreSQL
- Docker

Nice to have
- E-commerce experience
- AWS`,
    steps: [
      ['SAVED', 18],
      ['APPLIED', 16],
    ],
    matchScore: 73,
    required: ['Node.js', 'Express', 'GraphQL', 'PostgreSQL', 'Docker'],
    niceToHave: ['E-commerce experience', 'AWS'],
    matched: ['Node.js', 'Express', 'PostgreSQL', 'Docker', 'E-commerce experience'],
    missing: ['GraphQL'],
    tips: [
      'Start with the online shop you maintained; it matches their business directly.',
      'Describe Docker honestly as basic, with one example of how you use it.',
      'Put a small GraphQL API on GitHub to cover the one missing skill.',
    ],
  },
  {
    company: 'Cobalt Health',
    title: 'Senior Platform Engineer',
    location: 'Remote (EU hours)',
    description: `Cobalt Health stores medical images for hospitals. The platform team keeps everything running.

Responsibilities
- Run our Kubernetes clusters on AWS
- Write infrastructure as code with Terraform
- Set up monitoring and on-call practices

Requirements
- 5+ years in platform, DevOps or backend roles
- Kubernetes, AWS and Terraform in production
- Scripting in Go or Python
- Linux

Nice to have
- Node.js
- Healthcare compliance`,
    steps: [['SAVED', 5]],
    matchScore: 22,
    required: ['Kubernetes', 'AWS', 'Terraform', 'Go', 'Linux'],
    niceToHave: ['Node.js', 'Healthcare compliance'],
    matched: ['Node.js'],
    missing: ['Kubernetes', 'AWS', 'Terraform', 'Go', 'Linux'],
    tips: [
      'This is a senior infrastructure role; your experience fits product teams better.',
      'If platform work interests you, start by running one project on Kubernetes.',
      'Use your GitHub Actions work as an honest first step towards DevOps.',
    ],
  },
  {
    company: 'Juniper & Co',
    title: 'TypeScript Developer',
    location: 'Bangkok (on-site)',
    salary: '50,000 - 70,000 THB',
    description: `Juniper & Co builds internal tools for hotels.

You will
- Develop web tools in TypeScript, React and NestJS
- Meet hotel staff and turn their problems into simple screens
- Support releases and fix bugs quickly

You bring
- 2+ years of TypeScript
- React and a Node.js framework
- SQL databases
- Clear communication in English and Thai

Nice to have
- Redis
- AWS`,
    steps: [['SAVED', 1]],
    matchScore: 88,
    required: ['TypeScript', 'React', 'NestJS', 'SQL', 'English', 'Thai'],
    niceToHave: ['Redis', 'AWS'],
    matched: ['TypeScript', 'React', 'NestJS', 'SQL', 'English', 'Thai', 'Redis'],
    missing: [],
    tips: [
      'Show how you turned a customer problem into a simple dashboard screen.',
      'State your Thai level as conversational, and be ready to speak it.',
      'Mention the booking platform, since hotels work with bookings every day.',
    ],
  },
];

function toJob(job: SeedJob, resumeId: string, position: number): Prisma.JobCreateWithoutUserInput {
  const current = job.steps.at(-1);
  const applied = job.steps.find(([status]) => status === 'APPLIED');
  if (!current || !job.steps[0]) throw new Error(`${job.company} needs at least one step`);
  return {
    company: job.company,
    title: job.title,
    location: job.location,
    salary: job.salary,
    description: job.description,
    notes: job.notes,
    status: current[0],
    position,
    appliedAt: applied && daysAgo(applied[1]),
    createdAt: daysAgo(job.steps[0][1]),
    history: {
      create: job.steps.map(([to, days], i) => ({
        from: job.steps[i - 1]?.[0] ?? null,
        to,
        changedAt: daysAgo(days),
      })),
    },
    resumeReview: job.resumeSuggestions && {
      create: {
        resumeId,
        suggestions: job.resumeSuggestions.map((suggestion) => ({ ...suggestion })),
      },
    },
    tasks: { create: job.tasks?.() },
    questions: {
      create: job.questions?.map((question, position) => ({ ...question, position })),
    },
    analysis: {
      create: {
        status: 'DONE',
        matchScore: job.matchScore,
        requiredSkills: job.required,
        niceToHave: job.niceToHave,
        matchedSkills: job.matched,
        missingSkills: job.missing,
        tips: job.tips,
        coverLetter: job.letter?.text,
        coverLetterTone: job.letter?.tone,
        coverLetterLength: job.letter?.length,
        model: 'seed',
        attempts: 1,
      },
    },
  };
}

export const DEMO_JOB_COUNT = JOBS.length;

/** Replaces the resume and jobs of the demo user. Analyses are written by hand: no AI is called. */
export async function writeDemoContent(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<void> {
  await tx.job.deleteMany({ where: { userId } });
  await tx.resume.deleteMany({ where: { userId } });
  const resume = await tx.resume.create({
    data: { userId, fileName: 'demo-resume.pdf', text: RESUME },
  });
  await tx.user.update({
    where: { id: userId },
    data: {
      jobs: { create: JOBS.map((job, position) => toJob(job, resume.id, position)) },
    },
  });
}
