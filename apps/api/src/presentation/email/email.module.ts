import { Module } from '@nestjs/common';
import { WriteEmailUseCase } from '../../core/application/email/use-cases/write-email.use-case';
import { ProcessingModule } from '../../core/infrastructure/queue/processing.module';
import { EmailController } from './email.controller';

@Module({
  imports: [ProcessingModule],
  controllers: [EmailController],
  providers: [WriteEmailUseCase],
})
export class EmailModule {}
