import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards, UnauthorizedException } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { AuthResponseDto, LoginDto, RegisterDto } from './auth.dto.js';
import { JwtAuthGuard } from './guards.js';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Auth') @Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  private setCookie(res: Response, token: string) {
    res.cookie('refresh_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/auth', maxAge: 7 * 24 * 60 * 60 * 1000 });
  }
  @Post('register') @HttpCode(201) @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Регистрация (роль всегда USER)' }) @ApiResponse({ status: 201, type: AuthResponseDto })
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) { const result = await this.auth.register(dto.email, dto.password); this.setCookie(res, result.refreshToken); return { accessToken: result.accessToken, user: result.user }; }

  @Post('login') @HttpCode(HttpStatus.OK) @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Вход' }) @ApiResponse({ status: 200, type: AuthResponseDto })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) { const result = await this.auth.login(dto.email, dto.password); this.setCookie(res, result.refreshToken); return { accessToken: result.accessToken, user: result.user }; }

  @Post('refresh') @HttpCode(HttpStatus.OK) @Throttle({ default: { limit: 10, ttl: 60_000 } }) @UseGuards(AuthGuard('jwt-refresh'))
  @ApiOperation({ summary: 'Обновление access/refresh токенов с ротацией cookie' }) @ApiResponse({ status: 200, type: AuthResponseDto })
  async refresh(@Req() req: Request & { user: { sub: string } }, @Res({ passthrough: true }) res: Response) {
    const presented = req.cookies?.refresh_token as string | undefined;
    if (!presented) throw new UnauthorizedException();
    const result = await this.auth.refresh(req.user.sub, presented); this.setCookie(res, result.refreshToken); return { accessToken: result.accessToken, user: result.user };
  }

  @Post('logout') @HttpCode(HttpStatus.NO_CONTENT) @UseGuards(JwtAuthGuard) @ApiBearerAuth()
  @ApiOperation({ summary: 'Выход, очистка refresh-сессии и cookie' })
  async logout(@Req() req: Request & { user: { id: string } }, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.user.id); res.clearCookie('refresh_token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/auth' });
  }
  @Get('session') @UseGuards(JwtAuthGuard) @ApiBearerAuth() @ApiOperation({ summary: 'Проверка access JWT' })
  session(@Req() req: Request & { user: { id: string; email: string; role: string } }) { return req.user; }
}
