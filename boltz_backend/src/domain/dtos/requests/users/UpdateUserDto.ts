import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './CreateUserDto.js';

export class UpdateUserDto extends PartialType(

  // usuários não podem atualizar email no momento
  OmitType(CreateUserDto, ['email'] as const),
) {}