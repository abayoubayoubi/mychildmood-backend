import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ChildrenModule } from './children/children.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { DailyEntriesModule } from './daily-entries/daily-entries.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ChildrenModule,
    DailyEntriesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Toutes les routes sont protégées par défaut ; utiliser @Public() pour les exceptions
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
})
export class AppModule {}
