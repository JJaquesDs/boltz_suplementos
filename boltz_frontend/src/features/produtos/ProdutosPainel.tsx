import { useCallback, useEffect, useMemo, useState } from 'react';
import { PencilLine, TrashOff } from 'lucide-react';
import { getErrorMessage } from '../../api/getErrorMessage.ts';
import { deleteProduto, getAllProdutos, type Produto } from './apiProdutos.ts';
import { ProdutoForm } from './ProdutosForm.tsx';
import EnviarButton from '../../components/ui/EnviarButton.tsx';
import {useSelecaoExclusao} from "./hooks/useSelecaoExclusao.ts";
import SecondaryButton from "../../components/ui/SecondaryButton.tsx";

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function ProdutosPainel() {
    const [produtos, setProdutos] = useState<Produto[] | null>(null);
    const [erros, setErros] = useState<string[]>([]);
    const [editando, setEditando] = useState<Produto | 'novo' | null>(null);

    const carregar = useCallback(() => {
        setErros([]);
        getAllProdutos().then(setProdutos).catch((e) => setErros(getErrorMessage(e)));
    }, []);

    useEffect(carregar, [carregar]);

    const ids = useMemo(() => produtos?.map((p) => p.id) ?? [], [produtos]);
    const selecao = useSelecaoExclusao(ids, deleteProduto, carregar, setErros);

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <EnviarButton
                    type="button"
                    size="md"
                    text="Novo produto"
                    className="bg-brand"
                    onClick={() => setEditando('novo')}
                />

                <EnviarButton
                    type="button"
                    size="md"
                    className="bg-fog-2"
                    loading={selecao.excluindo}
                    loadingText="Excluindo..."
                    onClick={selecao.executarOuAtivar}
                >
                    <div className="inline-flex gap-x-1 ml-2 items-center justify-center
                            transition-transform duration-300 ease-in-out
                            group-hover:scale-105 group-hover:font-semibold
                            after:invisible after:h-0 after:overflow-hidden
                            after:font-semibold after:content-[attr(data-text)] after:select-none"
                    >
                        <TrashOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                            {!selecao.ativo ? 'Excluir' : selecao.selecionados.length ? `Confirmar exclusão (
                                ${selecao.selecionados.length}
                            )` : 'Excluir selecionados'}
                        </span>
                    </div>
                </EnviarButton>

                {selecao.ativo && !selecao.excluindo && (
                    <SecondaryButton
                        type="button"
                        className="border-none"
                        onClick={selecao.cancelar}
                        text="Cancelar"
                    />
                )}
            </div>

            {editando && (
                <ProdutoForm
                    key={editando === 'novo' ? 'novo' : editando.id}
                    produto={editando === 'novo' ? null : editando}
                    aoCancelar={() => setEditando(null)}
                    aoSalvar={() => {
                        setEditando(null);
                        carregar();
                    }}
                />
            )}

            {erros.map((m) => (
                <p key={m} role="alert" className="text-danger">{m}</p>
            ))}

            {!produtos ? (!erros.length && <p>Carregando produtos...</p>) : !produtos.length ? (
                <p>Nenhum produto cadastrado.</p>
            ) : (
                <div className="overflow-x-auto rounded-card border border-line bg-surface">
                    <table className="w-full text-left text-sm [&_td]:p-3 [&_th]:p-3">
                        <thead className="bg-tint">
                        <tr>
                            {selecao.ativo && (
                                <th className="w-10 text-center">
                                    <input type="checkbox" checked={selecao.todosSelecionados} onChange={selecao.alternarTodos} className="h-4 w-4 cursor-pointer accent-brand" />
                                </th>
                            )}
                            <th className="text-center">Código</th>
                            <th className="text-center">Nome do Produto</th>
                            <th className="text-center">Preço de custo</th>
                            <th className="text-center">Preço de venda</th>
                            <th className="text-center">Quantidade estoque</th>
                            <th className="text-center">Saídas individuais</th>
                            <th className="text-center">Saídas combo</th>
                            <th className="text-center">Editar produto</th>
                        </tr>
                        </thead>
                        <tbody>
                        {produtos.map((p) => {
                            const marcado = selecao.selecionados.includes(p.id);
                            return (
                                <tr key={p.id} className={
                                    `border-t border-line ${selecao.ativo && marcado ? 'bg-danger' : ''}`
                                }>
                                    {selecao.ativo && (
                                        <td className="text-center">
                                            <input type="checkbox" checked={marcado} onChange={() => selecao.alternar(p.id)} className="h-4 w-4 cursor-pointer accent-brand" />
                                        </td>
                                    )}
                                    <td className="text-center">{p.codProduto}</td>
                                    <td className="text-center">{p.nomeProduto}</td>
                                    <td className="text-center tabular-nums">{moeda.format(p.precoCusto)}</td>
                                    <td className="text-center tabular-nums">{moeda.format(p.precoVenda)}</td>
                                    <td className="text-center tabular-nums">{p.quantEstoque}</td>
                                    <td className="text-center tabular-nums">{p.saidasInd}</td>
                                    <td className="text-center tabular-nums">{p.saidasCombo ?? 0}</td>
                                    <td className="text-center">
                                        <div className="flex justify-center">
                                            <PencilLine onClick={() => setEditando(p)} className="cursor-pointer rounded-sm text-link hover:text-focus" />
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}