import { Controller, Delete, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { GuardianProfile } from '../auth/dto/auth-response.dto';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getProfile(@CurrentUser() user: AuthenticatedUser): Promise<GuardianProfile> {
    return this.usersService.findById(user.id);
  }

  @Delete('me')
  deleteAccount(@CurrentUser() user: AuthenticatedUser): Promise<{ message: string }> {
    return this.usersService.deleteAccount(user.id);
  }
}
