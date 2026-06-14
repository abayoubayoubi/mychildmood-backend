import { Module } from '@nestjs/common';

import { ChildrenModule } from '../children/children.module';
import { DailyEntriesController } from './daily-entries.controller';
import { DailyEntriesService } from './daily-entries.service';

@Module({
  imports: [ChildrenModule],
  controllers: [DailyEntriesController],
  providers: [DailyEntriesService],
})
export class DailyEntriesModule {}
