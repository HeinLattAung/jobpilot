import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { SessionService } from '../../core/application/auth/services/session.service';
import { DeleteAccountUseCase } from '../../core/application/auth/use-cases/delete-account.use-case';
import { DemoLoginUseCase } from '../../core/application/auth/use-cases/demo-login.use-case';
import { GetMeUseCase } from '../../core/application/auth/use-cases/get-me.use-case';
import { LoginUseCase } from '../../core/application/auth/use-cases/login.use-case';
import { LogoutUseCase } from '../../core/application/auth/use-cases/logout.use-case';
import { RefreshUseCase } from '../../core/application/auth/use-cases/refresh.use-case';
import { RegisterUseCase } from '../../core/application/auth/use-cases/register.use-case';
import { UpdateProfileUseCase } from '../../core/application/auth/use-cases/update-profile.use-case';
import { BcryptHasherAdapter } from '../../core/infrastructure/auth/bcrypt-hasher.adapter';
import { JwtTokenAdapter } from '../../core/infrastructure/auth/jwt-token.adapter';
import { JwtStrategy } from '../../core/infrastructure/auth/jwt.strategy';
import { PrismaDemoContentAdapter } from '../../core/infrastructure/demo/prisma-demo-content.adapter';
import { PrismaSessionRepository } from '../../core/infrastructure/repositories/prisma-session.repository';
import { PrismaUserRepository } from '../../core/infrastructure/repositories/prisma-user.repository';
import { AuthController } from './auth.controller';

@Module({
  // Secrets are passed per call by JwtTokenAdapter, because access and refresh tokens use different ones.
  imports: [PassportModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    { provide: 'IUserRepository', useClass: PrismaUserRepository },
    { provide: 'ISessionRepository', useClass: PrismaSessionRepository },
    { provide: 'IDemoContent', useClass: PrismaDemoContentAdapter },
    { provide: 'IHasher', useClass: BcryptHasherAdapter },
    { provide: 'ITokenService', useClass: JwtTokenAdapter },
    JwtStrategy,
    SessionService,
    RegisterUseCase,
    LoginUseCase,
    DemoLoginUseCase,
    RefreshUseCase,
    LogoutUseCase,
    GetMeUseCase,
    UpdateProfileUseCase,
    DeleteAccountUseCase,
  ],
  exports: ['IUserRepository'],
})
export class AuthModule {}
