import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DailyEntry } from '@prisma/client';

import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { DailyEntriesService } from './daily-entries.service';
import { CreateDailyEntryDto } from './dto/create-daily-entry.dto';

@ApiTags('daily-entries')
@ApiBearerAuth()
@Controller('children/:id/entries')
export class DailyEntriesController {
  constructor(private readonly dailyEntriesService: DailyEntriesService) {}

  @Post()
  create(
    @Param('id') childId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateDailyEntryDto,
  ): Promise<DailyEntry> {
    return this.dailyEntriesService.create(childId, user.id, dto);
  }

  @Get()
  findAll(
    @Param('id') childId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<DailyEntry[]> {
    return this.dailyEntriesService.findAll(childId, user.id);
  }

  @Get('latest')
  findLatest(
    @Param('id') childId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<DailyEntry | null> {
    return this.dailyEntriesService.findLatest(childId, user.id);
  }
}
