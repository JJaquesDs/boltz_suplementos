import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Email inválido.' })
  @IsNotEmpty({ message: 'Email deve ser informado.' })
  email: string;

  @IsString({ message: 'A senha deve ser um texto.' })
  @IsNotEmpty({ message: 'Senha deve ser informada.' })
  @MinLength(8, { message: 'Senha deve conter pelo menos 8 dígitos.' })
  @MaxLength(24, { message: 'Senha não pode ultrapassar 24 caracteres.' })
  password: string;
}