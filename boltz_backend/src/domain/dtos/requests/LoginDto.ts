import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {

  @IsString()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

}