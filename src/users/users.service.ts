import { Injectable, NotFoundException } from '@nestjs/common';

import { GuardianProfile, toGuardianProfile } from '../auth/dto/auth-response.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<GuardianProfile> {
    const guardian = await this.prisma.guardian.findUnique({
      where: { id },
      include: { children: true },
    });
    if (!guardian) {
      throw new NotFoundException('Responsable introuvable.');
    }
    return toGuardianProfile(guardian);
  }

  /**
   * Suppression complète du compte (RGPD) :
   * enfants, états quotidiens, tokens et préférences sont supprimés en cascade.
   */
  async deleteAccount(id: string): Promise<{ message: string }> {
    await this.prisma.guardian.delete({ where: { id } });
    return { message: 'Compte et données associées supprimés.' };
  }
}
