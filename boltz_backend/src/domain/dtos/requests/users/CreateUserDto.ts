import {
  IsNotEmpty,
  IsEmail,
  IsString,
  Matches,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateUserDto {
  @IsString({ message: 'Nome inválido.' })
  @IsNotEmpty({ message: 'Nome deve ser informado.' })
  name: string;

  @IsEmail({}, { message: 'Email inválido.' })
  @IsNotEmpty({ message: 'Email deve ser informado.' })
  email: string;

  @IsString()
  // transform tira tudo que não é digito
  @Transform(({ value }) =>
    typeof value === 'string' ? value.replace(/\D/g, '') : value,
  )
  // 11 número celular (fixo de 10 não aceita)
  @Matches(/^\d{11}$/, { message: 'Contato inválido: informe o DDD primeiro.' })
  @IsNotEmpty({ message: 'Contato deve ser informado.' })
  contato: string;

  @IsString({ message: 'A senha deve ser um texto.' })
  @IsNotEmpty({ message: 'Senha deve ser informada.' })
  @MinLength(8, { message: 'Senha deve conter pelo menos 8 dígitos.' })
  @MaxLength(24, { message: 'Senha não pode ultrapassar 24 caracteres.' })
  password: string;
}
