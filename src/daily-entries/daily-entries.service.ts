import { Injectable } from '@nestjs/common';
import { DailyEntry } from '@prisma/client';

import { ChildrenService } from '../children/children.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDailyEntryDto } from './dto/create-daily-entry.dto';

@Injectable()
export class DailyEntriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly childrenService: ChildrenService,
  ) {}

  async create(
    childId: string,
    guardianId: string,
    dto: CreateDailyEntryDto,
  ): Promise<DailyEntry> {
    await this.childrenService.assertOwnership(childId, guardianId);
    return this.prisma.dailyEntry.create({
      data: {
        childId,
        recordedById: guardianId,
        mood: dto.mood,
        pain: dto.pain,
        temperature: dto.temperature ?? null,
        sleep: dto.sleep,
        appetite: dto.appetite,
        medicationTaken: dto.medicationTaken,
        behavior: dto.behavior,
        notes: dto.notes ?? null,
        symptoms: dto.symptoms ?? null,
        vomiting: dto.vomiting ?? false,
        cough: dto.cough ?? false,
        unusualFatigue: dto.unusualFatigue ?? false,
        observationTime: dto.observationTime ?? null,
        measurements: dto.measurements ?? null,
      },
    });
  }

  async findAll(childId: string, guardianId: string): Promise<DailyEntry[]> {
    await this.childrenService.assertOwnership(childId, guardianId);
    return this.prisma.dailyEntry.findMany({
      where: { childId },
      orderBy: { date: 'desc' },
    });
  }

  async findLatest(childId: string, guardianId: string): Promise<DailyEntry | null> {
    await this.childrenService.assertOwnership(childId, guardianId);
    return this.prisma.dailyEntry.findFirst({
      where: { childId },
      orderBy: { date: 'desc' },
    });
  }
}
