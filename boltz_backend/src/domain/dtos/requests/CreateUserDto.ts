import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

import { Transform } from 'class-transformer';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  // transform tira tudo que não é digito
  @Transform(
    ({value}) => (
      typeof value === "string" ? value.replace(/\D/g, ''): value
    )
  )
  // 11 número celular (fixo de 10 não aceita)
  @Matches(/^\d{11}$/, { message: 'Contato inválido: informe o DDD primeiro.' })
  @IsNotEmpty()
  contato: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}
