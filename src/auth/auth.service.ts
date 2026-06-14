import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';

import { PrismaService } from '../prisma/prisma.service';
import { AuthResponseDto, GuardianProfile, toGuardianProfile } from './dto/auth-response.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

const BCRYPT_ROUNDS = 12;
const RESET_TOKEN_TTL_MINUTES = 30;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existing = await this.prisma.guardian.findUnique({
      where: { email: dto.guardian.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('Un compte existe déjà avec cet email.');
    }

    const passwordHash = await bcrypt.hash(dto.guardian.password, BCRYPT_ROUNDS);

    // Création responsable + enfant en une transaction
    const guardian = await this.prisma.guardian.create({
      data: {
        firstName: dto.guardian.firstName,
        lastName: dto.guardian.lastName,
        email: dto.guardian.email.toLowerCase(),
        passwordHash,
        phone: dto.guardian.phone,
        isParent: dto.guardian.isParent,
        relationship: dto.guardian.isParent ? 'Parent' : dto.guardian.relationship ?? null,
        children: {
          create: {
            firstName: dto.child.firstName,
            lastName: dto.child.lastName,
            birthDate: new Date(dto.child.birthDate),
            gender: dto.child.gender ?? null,
            weight: dto.child.weight ?? null,
            height: dto.child.height ?? null,
            condition: dto.child.condition ?? null,
            communication: dto.child.communication ?? 'AUCUNE',
            allergies: dto.child.allergies ?? null,
            medications: dto.child.medications ?? null,
            specialNeeds: dto.child.specialNeeds ?? null,
            doctorName: dto.child.doctorName ?? null,
            doctorPhone: dto.child.doctorPhone ?? null,
            medicalNotes: dto.child.medicalNotes ?? null,
          },
        },
      },
      include: { children: true },
    });

    return this.buildAuthResponse(toGuardianProfile(guardian));
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const guardian = await this.prisma.guardian.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: { children: true },
    });
    if (!guardian || !(await bcrypt.compare(dto.password, guardian.passwordHash))) {
      throw new UnauthorizedException('Email ou mot de passe incorrect.');
    }
    return this.buildAuthResponse(toGuardianProfile(guardian));
  }

  async getMe(guardianId: string): Promise<GuardianProfile> {
    const guardian = await this.prisma.guardian.findUnique({
      where: { id: guardianId },
      include: { children: true },
    });
    if (!guardian) {
      throw new NotFoundException('Compte introuvable.');
    }
    return toGuardianProfile(guardian);
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const guardian = await this.prisma.guardian.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    // Réponse identique que le compte existe ou non (pas de fuite d'information)
    const message = 'Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.';

    if (guardian) {
      const token = randomBytes(32).toString('hex');
      const tokenHash = createHash('sha256').update(token).digest('hex');

      await this.prisma.passwordResetToken.create({
        data: {
          guardianId: guardian.id,
          tokenHash,
          expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000),
        },
      });

      // En développement : pas d'envoi d'email, le lien est affiché en console
      const frontendUrl = this.config.get<string>('FRONTEND_URL', 'http://localhost:4200');
      this.logger.log('--- LIEN DE RÉINITIALISATION (dev) ---');
      this.logger.log(`${frontendUrl}/reset-password?token=${token}`);
      this.logger.log(`Token : ${token} (valide ${RESET_TOKEN_TTL_MINUTES} min)`);
      this.logger.log('---------------------------------------');
    }

    return { message };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Token invalide ou expiré.');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS);

    await this.prisma.$transaction([
      this.prisma.guardian.update({
        where: { id: resetToken.guardianId },
        data: { passwordHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return { message: 'Mot de passe réinitialisé avec succès.' };
  }

  private buildAuthResponse(guardian: GuardianProfile): AuthResponseDto {
    const accessToken = this.jwt.sign({ sub: guardian.id, email: guardian.email });
    return { accessToken, guardian };
  }
}
