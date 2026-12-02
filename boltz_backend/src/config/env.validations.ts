import { IsNotEmpty, IsNumber, IsString, validateSync } from 'class-validator';
import { plainToInstance } from 'class-transformer';


class EnvironmentsVariables {

  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string;

  @IsNumber()
  PORT!: number;

}

export function validateEnv(config: Record<string, unknown>){
  const validatedConfig = plainToInstance(EnvironmentsVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validatedConfig;

}