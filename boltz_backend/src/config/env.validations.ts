import { isNotEmpty, IsNotEmpty, IsNumber, IsString, validateSync } from 'class-validator';
import { plainToInstance } from 'class-transformer';


class EnvironmentsVariables {

  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string;

  @IsNotEmpty()
  JWT_ACCESS_TTL: string;

  @IsNumber()
  PORT!: number;

  @IsNotEmpty()
  DATABASE_URL: string;

  @IsNotEmpty()
  FRONTEND_URL: string;
}

export function validarEnv(config: Record<string, unknown>){
  const validarConfig = plainToInstance(EnvironmentsVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validarConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validarConfig;

}