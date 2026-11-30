import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateHouseDto {
  @ApiProperty({ example: 'Sunny apartment downtown' }) @IsString() @MinLength(3) @MaxLength(160) title!: string;
  @ApiProperty({ example: 'Bright two-bedroom apartment close to transit.' }) @IsString() @MinLength(10) @MaxLength(5000) description!: string;
  @ApiProperty({ example: 'Tashkent' }) @IsString() @MinLength(2) @MaxLength(100) city!: string;
  @ApiProperty({ example: 75.5, minimum: 0.01 }) @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) @Max(1000000) pricePerNight!: number;
}
export class UpdateHouseDto {
  @ApiPropertyOptional({ example: 'Sunny apartment downtown' }) @ValidateIf((_, v) => v !== undefined) @IsString() @MinLength(3) @MaxLength(160) title?: string;
  @ApiPropertyOptional({ example: 'Bright apartment.' }) @ValidateIf((_, v) => v !== undefined) @IsString() @MinLength(10) @MaxLength(5000) description?: string;
  @ApiPropertyOptional({ example: 'Tashkent' }) @ValidateIf((_, v) => v !== undefined) @IsString() @MinLength(2) @MaxLength(100) city?: string;
  @ApiPropertyOptional({ example: 80.0 }) @ValidateIf((_, v) => v !== undefined) @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) @Max(1000000) pricePerNight?: number;
}
export class HouseQueryDto {
  @ApiPropertyOptional({ example: 'Tashkent' }) @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional({ example: 20 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) minPrice?: number;
  @ApiPropertyOptional({ example: 150 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) maxPrice?: number;
  @ApiPropertyOptional({ example: '2030-05-01', description: 'Если указаны обе даты, проверяется доступность' }) @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({ strict: true }) checkIn?: string;
  @ApiPropertyOptional({ example: '2030-05-05' }) @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({ strict: true }) checkOut?: string;
}
