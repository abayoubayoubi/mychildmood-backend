import { AppetiteLevel, Behavior, Mood, SleepQuality } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateDailyEntryDto {
  @IsEnum(Mood)
  mood: Mood;

  @IsInt()
  @Min(0)
  @Max(10)
  pain: number;

  @IsOptional()
  @IsNumber()
  @Min(30)
  @Max(45)
  temperature?: number;

  @IsEnum(SleepQuality)
  sleep: SleepQuality;

  @IsEnum(AppetiteLevel)
  appetite: AppetiteLevel;

  @IsBoolean()
  medicationTaken: boolean;

  @IsEnum(Behavior)
  behavior: Behavior;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  symptoms?: string;

  @IsOptional()
  @IsBoolean()
  vomiting?: boolean;

  @IsOptional()
  @IsBoolean()
  cough?: boolean;

  @IsOptional()
  @IsBoolean()
  unusualFatigue?: boolean;

  @IsOptional()
  @IsString()
  observationTime?: string;

  @IsOptional()
  @IsString()
  measurements?: string;
}
