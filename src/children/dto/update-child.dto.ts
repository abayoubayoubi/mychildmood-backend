import { PartialType } from '@nestjs/swagger';

import { CreateChildDto } from '../../auth/dto/create-child.dto';

export class UpdateChildDto extends PartialType(CreateChildDto) {}
