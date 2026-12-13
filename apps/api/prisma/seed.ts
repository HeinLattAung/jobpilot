/**
 * Creates the demo account (SPEC §11), or resets it. Its id stays the same, so visitors who are
 * logged in to it stay logged in. Other users are never touched.
 */
import { PrismaClient } from '@prisma/client';
import { hash } from 'bcrypt';
import { DEMO_JOB_COUNT, writeDemoContent } from '../src/core/infrastructure/demo/demo-content';

const DEMO = { email: 'demo@jobpilot.dev', password: 'demo1234', name: 'Demo User' };

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    const data = {
      email: DEMO.email,
      name: DEMO.name,
      passwordHash: await hash(DEMO.password, 10),
      isDemo: true,
      demoResetAt: new Date(),
    };
    const existed = await prisma.$transaction(
      async (tx) => {
        const demo = await tx.user.findFirst({ where: { isDemo: true } });
        const { id } = demo
          ? await tx.user.update({ where: { id: demo.id }, data })
          : await tx.user.create({ data });
        await writeDemoContent(tx, id);
        return demo !== null;
      },
      { maxWait: 10_000, timeout: 30_000 },
    );
    console.log(
      `${existed ? 'Reset' : 'Created'} ${DEMO.email} with ${DEMO_JOB_COUNT} sample jobs`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
