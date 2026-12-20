import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {

  @IsString({message: 'Email inválido.'})
  @IsNotEmpty({message: 'Email deve ser informado.'})
  email: string;

  @IsString()
  @IsNotEmpty({message: 'Senha deve ser informada.'})
  password: string;

}