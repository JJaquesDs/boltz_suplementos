import { PartialType } from '@nestjs/mapped-types';
import { CreateProdutoDto } from './CreateProdutoDto.js';

export class UpdateProdutoDto extends PartialType(CreateProdutoDto){

}