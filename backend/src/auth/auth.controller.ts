import { Body, Controller, Post, UseGuards, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { Request } from 'express';
import { RefreshJwtGuard } from './refresh.guard';

class RegisterDto { @IsEmail() email: string; @IsString() @MinLength(6) password: string; }
class LoginDto { @IsEmail() email: string; @IsString() password: string; }

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) { return this.auth.register(dto.email, dto.password); }

  @Post('login')
  login(@Body() dto: LoginDto) { return this.auth.login(dto.email, dto.password); }

  @UseGuards(RefreshJwtGuard)
  @Post('refresh')
  refresh(@Req() req: Request) { return this.auth.refresh((req as any).user); }
}
