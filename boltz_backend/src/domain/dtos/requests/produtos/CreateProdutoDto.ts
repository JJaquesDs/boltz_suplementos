import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';


export class CreateProdutoDto {
  @IsString({ message: 'Nome do produto inválido.' })
  @IsNotEmpty({ message: 'Nome deve ser informado.' })
  nomeProduto: string;

  @IsString({ message: 'Código do produto inválido.' })
  @IsNotEmpty({ message: 'Nome deve ser informado.' })
  codProduto: string;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Preço inválido (Valor aceito para duas casas decimais).' },
  )
  @IsNotEmpty({ message: 'O preço é obrigatório.' })
  @IsPositive({ message: 'O preço deve ser maior que zero.' })
  precoCusto: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Preço inválido (Valor aceito para duas casas decimais).' },
  )
  @IsNotEmpty({ message: 'O preço é obrigatório' })
  @IsPositive({ message: 'O preço deve ser maior que zero.' })
  precoVenda: number;

  @IsNumber(
    { maxDecimalPlaces: 0 },
    {
      message: 'Quantidade inválida (Valor aceito não contém casas decimais).',
    },
  )
  @IsNotEmpty({ message: 'A quantidade é obrigatória' })
  @IsPositive({ message: 'A quantidade deve ser maior que zero.' })
  quantEstoque: number;

  @IsNumber(
    { maxDecimalPlaces: 0 },
    {
      message: 'Quantidade inválida (Valor aceito não contém casas decimais).',
    },
  )
  @IsPositive({ message: 'As saídas deve ser maior que zero.' })
  @IsOptional()
  saidasInd: number;

  @IsNumber(
    { maxDecimalPlaces: 0 },
    {
      message: 'Quantidade inválida (Valor aceito não contém casas decimais).',
    },
  )
  @IsPositive({ message: 'As saídas deve ser maior que zero.' })
  @IsOptional()
  saidasCombo: number;
}
