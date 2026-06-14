import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Child } from '@prisma/client';

import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { ChildrenService } from './children.service';
import { UpdateChildDto } from './dto/update-child.dto';

@ApiTags('children')
@ApiBearerAuth()
@Controller('children')
export class ChildrenController {
  constructor(private readonly childrenService: ChildrenService) {}

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Child> {
    return this.childrenService.findOne(id, user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateChildDto,
  ): Promise<Child> {
    return this.childrenService.update(id, user.id, dto);
  }
}
