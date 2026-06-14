import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Child } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { UpdateChildDto } from './dto/update-child.dto';

@Injectable()
export class ChildrenService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Vérifie que l'enfant existe ET appartient au responsable connecté.
   * Empêche tout accès aux données d'un autre utilisateur.
   */
  async assertOwnership(childId: string, guardianId: string): Promise<Child> {
    const child = await this.prisma.child.findUnique({ where: { id: childId } });
    if (!child) {
      throw new NotFoundException('Enfant introuvable.');
    }
    if (child.guardianId !== guardianId) {
      throw new ForbiddenException('Accès refusé à cet enfant.');
    }
    return child;
  }

  async findOne(childId: string, guardianId: string): Promise<Child> {
    return this.assertOwnership(childId, guardianId);
  }

  async update(childId: string, guardianId: string, dto: UpdateChildDto): Promise<Child> {
    await this.assertOwnership(childId, guardianId);
    return this.prisma.child.update({
      where: { id: childId },
      data: {
        ...dto,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
      },
    });
  }
}
