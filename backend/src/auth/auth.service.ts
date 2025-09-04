import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  private signTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwt.sign(payload, { secret: process.env.JWT_ACCESS_SECRET || 'access', expiresIn: '15m' });
    const refreshToken = this.jwt.sign(payload, { secret: process.env.JWT_REFRESH_SECRET || 'refresh', expiresIn: '7d' });
    return { accessToken, refreshToken };
  }

  async register(email: string, password: string) {
    const existing = await this.users.findByEmail(email);
    if (existing) throw new BadRequestException('Email already in use');
    const hash = await bcrypt.hash(password, 10);
    const user = await this.users.create({ id: uuid(), email, password: hash, role: 'user' } as any);
    const tokens = this.signTokens(user);
    return { user: this.users.sanitize(user), ...tokens };
  }

  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    const tokens = this.signTokens(user);
    return { user: this.users.sanitize(user), ...tokens };
  }

  async refresh(user: User) {
    const tokens = this.signTokens(user);
    return { user: this.users.sanitize(user), ...tokens };
  }
}
