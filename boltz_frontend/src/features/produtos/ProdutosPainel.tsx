import {useCallback, useEffect, useState} from 'react';
import {getErrorMessage} from '../../api/getErrorMessage.ts';
import {deleteProduto, getAllProdutos, type Produto} from './apiProdutos.ts';
import {ProdutoForm} from "./ProdutosForm.tsx";
import { TrashOff } from 'lucide-react';
import { PencilLine } from 'lucide-react';


const moeda = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});

export function ProdutosPainel() {
    const [produtos, setProdutos] = useState<Produto[] | null>(null);
    const [erros, setErros] = useState<string[]>([]);
    const [editando, setEditando] = useState<Produto | 'novo' | null>(null);
    const [excluindo, setExcluindo] = useState<string | null>(null);

    const carregar = useCallback(() => {
        setErros([]);
        getAllProdutos().then(setProdutos).catch((e) => setErros(getErrorMessage(e)));
    }, []);
    useEffect(carregar, [carregar]);

    async function excluir(id: string) {
        try {
            await deleteProduto(id);
            setExcluindo(null);
            if (editando !== 'novo' && editando?.id === id) setEditando(null);
            carregar();
        } catch (e) {
            setErros(getErrorMessage(e));
        }
    }

    return (
        <section className="space-y-4">
            <button onClick={() => setEditando('novo')}
                    className="rounded-field bg-brand px-4 py-2 text-sm font-semibold text-brand-ink">Novo produto
            </button>
            {editando && (
                <ProdutoForm key={editando === 'novo' ? 'novo' : editando.id}
                             produto={editando === 'novo' ? null : editando}
                             aoCancelar={() => setEditando(null)}
                             aoSalvar={() => {
                                 setEditando(null);
                                 carregar();
                             }}/>
            )}
            {erros.map((m) => <p key={m} role="alert" className="text-danger">{m}</p>)}
            {!produtos ? (!erros.length && <p>Carregando produtos...</p>) : !produtos.length ?
                <p>Nenhum produto cadastrado.</p> : (
                    <div className="overflow-x-auto rounded-card border border-line bg-surface">
                        <table className="w-full text-left text-sm [&_td]:p-3 [&_th]:p-3">
                            <thead className="bg-tint">
                            <tr>
                                <th className="text-center">Código</th>
                                <th>Nome</th>
                                <th className="text-rigth">Custo</th>
                                <th className="text-rigth">Venda</th>
                                <th className="text-center">Estoque</th>
                                <th className="text-center">Saídas individuais</th>
                                <th className="text-center">Saídas Combo</th>
                                <th className="text-center">Ações</th>
                            </tr>
                            </thead>
                            <tbody>
                            {produtos.map((p) => (
                                <tr key={p.id} className="border-t border-line">
                                    <td className="text-center">{p.codProduto}</td>
                                    <td>{p.nomeProduto}</td>
                                    <td className="text-rigth tabular-nums">{moeda.format(p.precoCusto)}</td>
                                    <td className="text-rigth tabular-nums">{moeda.format(p.precoVenda)}</td>
                                    <td className="text-center tabular-nums">{p.quantEstoque}</td>
                                    <td className="text-center tabular-nums">{p.saidasInd}</td>
                                    <td className="text-center tabular-nums">{p.saidasCombo}</td>
                                    <td className="flex justify-center space-x-4 whitespace-nowrap">
                                        {excluindo === p.id ? (<>
                                            <button onClick={() => excluir(p.id)}
                                                    className="font-semibold text-danger">Confirmar exclusão
                                            </button>
                                            <button onClick={() => setExcluindo(null)}>Cancelar</button>
                                        </>) : (<>
                                            <PencilLine onClick={() => setEditando(p)} className="text-link" />
                                            <TrashOff onClick={() => setExcluindo(p.id)} className="text-danger"/>

                                        </>)}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
        </section>
    );
}
