import { IsNotEmpty, IsNumber, IsString, validateSync } from 'class-validator';
import { plainToInstance } from 'class-transformer';


class EnvironmentsVariables {

  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string;

  @IsNumber()
  PORT!: number;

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