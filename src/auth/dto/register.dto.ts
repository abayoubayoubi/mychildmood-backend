import { Type } from 'class-transformer';
import { IsNotEmptyObject, ValidateNested } from 'class-validator';

import { CreateChildDto } from './create-child.dto';
import { CreateGuardianDto } from './create-guardian.dto';

export class RegisterDto {
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CreateGuardianDto)
  guardian: CreateGuardianDto;

  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => CreateChildDto)
  child: CreateChildDto;
}
