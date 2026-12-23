import { http } from "../../api/http.ts";

export type ProdutoInput = {
    nomeProduto: string;
    codProduto: string;
    precoCusto: number;
    precoVenda: number;
    quantEstoque: number;
    saidasInd: number;
    saidasCombo: number;
};
export type Produto = ProdutoInput & { id: string };

export const getAllProdutos = async () => (await http.get<Produto[]>('produtos/all')).data;
export const createProduto = async (data: ProdutoInput) => (await http.post<Produto>('produtos/create', data)).data;
export const updateProduto = async (id: string, data: ProdutoInput) => (await http.patch<Produto>(`produtos/update/${id}`, data)).data;
export const deleteProduto = async (id: string) => { await http.delete(`produtos/delete/${id}`); };
