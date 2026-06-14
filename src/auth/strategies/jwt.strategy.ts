import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../prisma/prisma.service';

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', 'change_this_secret'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const guardian = await this.prisma.guardian.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true },
    });
    if (!guardian) {
      throw new UnauthorizedException('Compte introuvable.');
    }
    return guardian;
  }
}
