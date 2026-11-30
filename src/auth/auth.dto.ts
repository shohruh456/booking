import { ApiProperty } from '@nestjs/swagger';
import { Allow, IsEmail, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'guest@example.com' }) @IsEmail() email!: string;
  @ApiProperty({ example: 'a-long-password', minLength: 12 }) @IsString() @MinLength(12) @MaxLength(128) password!: string;
  @ApiPropertyOptional({ enum: ['USER', 'ADMIN'], description: 'Игнорируется: роль регистрации всегда USER' }) @Allow() role?: unknown;
}
export class LoginDto {
  @ApiProperty({ example: 'guest@example.com' }) @IsEmail() email!: string;
  @ApiProperty({ example: 'a-long-password', minLength: 12 }) @IsString() @MinLength(12) @MaxLength(128) password!: string;
}
export class AuthResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiJ9...' }) accessToken!: string;
  @ApiProperty({ example: { id: 'uuid', email: 'guest@example.com', role: 'USER' } }) user!: { id: string; email: string; role: string };
}
