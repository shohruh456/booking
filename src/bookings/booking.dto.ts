import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsUUID, Matches } from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: '7b9a91df-6d80-4fc6-9b66-fbd58e825f04' }) @IsUUID() houseId!: string;
  @ApiProperty({ example: '2030-05-01', description: 'Дата заезда, не раньше текущей даты UTC' }) @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({ strict: true }) checkIn!: string;
  @ApiProperty({ example: '2030-05-05', description: 'Дата выезда, строго позже заезда' }) @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({ strict: true }) checkOut!: string;
}
