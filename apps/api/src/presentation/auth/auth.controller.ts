import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthSession, UserProfile } from '@jobpilot/shared';
import { AuthUser, type CurrentUser } from '../../common/decorators/auth-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { LoginDto, RefreshDto, RegisterDto } from '../../core/application/auth/dtos/auth.dto';
import { DemoLoginUseCase } from '../../core/application/auth/use-cases/demo-login.use-case';
import { GetMeUseCase } from '../../core/application/auth/use-cases/get-me.use-case';
import { LoginUseCase } from '../../core/application/auth/use-cases/login.use-case';
import { LogoutUseCase } from '../../core/application/auth/use-cases/logout.use-case';
import { RefreshUseCase } from '../../core/application/auth/use-cases/refresh.use-case';
import { RegisterUseCase } from '../../core/application/auth/use-cases/register.use-case';

/** Rate limit: 10 requests per minute per IP on each route. */
@ApiTags('auth')
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUser: RegisterUseCase,
    private readonly loginUser: LoginUseCase,
    private readonly demoLogin: DemoLoginUseCase,
    private readonly refreshSession: RefreshUseCase,
    private readonly logoutUser: LogoutUseCase,
    private readonly getMe: GetMeUseCase,
  ) {}

  @Public()
  @Post('register')
  @ResponseMessage('Account created')
  @ApiOperation({ summary: 'Create an account and log in' })
  register(@Body() dto: RegisterDto): Promise<AuthSession> {
    return this.registerUser.execute(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged in')
  @ApiOperation({ summary: 'Log in with email and password' })
  login(@Body() dto: LoginDto): Promise<AuthSession> {
    return this.loginUser.execute(dto);
  }

  @Public()
  @Post('demo')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Logged in to the demo account')
  @ApiOperation({ summary: 'Log in to the shared demo account' })
  demo(): Promise<AuthSession> {
    return this.demoLogin.execute();
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Session refreshed')
  @ApiOperation({ summary: 'Swap a refresh token for a new token pair (single use)' })
  refresh(@Body() dto: RefreshDto): Promise<AuthSession> {
    return this.refreshSession.execute(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ResponseMessage('Logged out')
  @ApiOperation({ summary: 'End the session; its refresh token stops working' })
  async logout(@AuthUser() user: CurrentUser): Promise<null> {
    await this.logoutUser.execute(user.id);
    return null;
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the logged-in user' })
  me(@AuthUser() user: CurrentUser): Promise<UserProfile> {
    return this.getMe.execute(user.id);
  }
}
