import { Injectable } from '@nestjs/common';
import type { AnswerFeedback } from '@jobpilot/shared';
import { Prisma } from '@prisma/client';
import type {
  InterviewAnswer,
  InterviewQuestion,
  NewQuestion,
} from '../../domain/entities/interview';
import type { IInterviewRepository } from '../../domain/repositories/interview.repository';
import { PrismaService } from '../prisma/prisma.service';

const WITH_ANSWERS = {
  answers: { orderBy: { createdAt: 'desc' } },
} satisfies Prisma.InterviewQuestionInclude;

@Injectable()
export class PrismaInterviewRepository implements IInterviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string, jobId: string): Promise<InterviewQuestion[]> {
    return this.prisma.interviewQuestion.findMany({
      where: { jobId, job: { userId } },
      include: WITH_ANSWERS,
      orderBy: { position: 'asc' },
    });
  }

  find(userId: string, jobId: string, questionId: string): Promise<InterviewQuestion | null> {
    return this.prisma.interviewQuestion.findFirst({
      where: { id: questionId, jobId, job: { userId } },
      include: WITH_ANSWERS,
    });
  }

  async replace(jobId: string, questions: NewQuestion[]): Promise<InterviewQuestion[]> {
    const [, created] = await this.prisma.$transaction([
      this.prisma.interviewQuestion.deleteMany({ where: { jobId } }),
      this.prisma.interviewQuestion.createManyAndReturn({
        data: questions.map((question, position) => ({ jobId, position, ...question })),
      }),
    ]);
    return created
      .sort((a, b) => a.position - b.position)
      .map((question) => ({ ...question, answers: [] }));
  }

  async addAnswer(
    questionId: string,
    text: string,
    feedback: AnswerFeedback,
  ): Promise<InterviewAnswer | null> {
    try {
      return await this.prisma.interviewAnswer.create({ data: { questionId, text, ...feedback } });
    } catch (error) {
      const gone = error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003';
      if (gone) return null;
      throw error;
    }
  }
}
