import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Repository } from 'typeorm';
import { Role, User } from '../common/entities.js';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>, private readonly jwt: JwtService, private readonly config: ConfigService) {}

  async register(email: string, password: string) {
    const user = this.users.create({ email: email.toLowerCase(), passwordHash: await argon2.hash(password), role: Role.USER });
    try { await this.users.save(user); } catch (error) {
      if ((error as { code?: string }).code === '23505') throw new ConflictException('Email already registered');
      throw error;
    }
    return this.issue(user);
  }

  async login(email: string, password: string) {
    const user = await this.users.createQueryBuilder('user').addSelect('user.passwordHash').where('user.email = :email', { email: email.toLowerCase() }).getOne();
    // Fake hash on missing email reduces account enumeration by response timing.
    const hash = user?.passwordHash ?? '$argon2id$v=19$m=65536,t=3,p=4$lahxxTrYutxXwTqx9uOudg$Q8uaIrP+lW9o1fFjJzF/f/iVTx9Qosy+6Hhs4R2U4xw';
    let valid = false;
    try { valid = await argon2.verify(hash, password); } catch { valid = false; }
    if (!user || !valid) throw new UnauthorizedException('Invalid email or password');
    return this.issue(user);
  }

  async refresh(userId: string, presented: string) {
    const user = await this.users.createQueryBuilder('user').addSelect('user.refreshTokenHash').where('user.id = :id', { id: userId }).getOne();
    if (!user?.refreshTokenHash) throw new UnauthorizedException('Invalid refresh token');
    let valid = false;
    try { valid = await argon2.verify(user.refreshTokenHash, presented); } catch { valid = false; }
    if (!valid) {
      // Reuse (or invalid cookie) revokes this user's refresh session.
      await this.users.update({ id: userId }, { refreshTokenHash: null });
      throw new UnauthorizedException('Refresh token reuse detected; sign in again');
    }
    const next = await this.makeTokens(user);
    const result = await this.users.createQueryBuilder().update(User).set({ refreshTokenHash: await argon2.hash(next.refreshToken) })
      .where('id = :id AND refresh_token_hash = :oldHash', { id: userId, oldHash: user.refreshTokenHash }).execute();
    if (!result.affected) {
      await this.users.update({ id: userId }, { refreshTokenHash: null });
      throw new UnauthorizedException('Refresh token reuse detected; sign in again');
    }
    return { accessToken: next.accessToken, refreshToken: next.refreshToken, user: this.safeUser(user) };
  }

  async logout(userId: string): Promise<void> { await this.users.update({ id: userId }, { refreshTokenHash: null }); }

  private async issue(user: User) {
    const tokens = await this.makeTokens(user);
    await this.users.update({ id: user.id }, { refreshTokenHash: await argon2.hash(tokens.refreshToken) });
    return { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: this.safeUser(user) };
  }
  private async makeTokens(user: User) {
    const base = { sub: user.id, email: user.email, role: user.role };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(base, { secret: this.config.getOrThrow('JWT_ACCESS_SECRET'), expiresIn: '15m' }),
      this.jwt.signAsync(base, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET'), expiresIn: '7d' }),
    ]);
    return { accessToken, refreshToken };
  }
  private safeUser(user: User) { return { id: user.id, email: user.email, role: user.role }; }
}
