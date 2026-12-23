import { useState, type SubmitEvent } from 'react';
import { FormCampos } from '../../components/layouts/FormCampos.tsx';
import EnviarButton from '../../components/ui/EnviarButton.tsx';
import { getErrorMessage } from '../../api/getErrorMessage.ts';
import { createProduto, updateProduto, type Produto } from './apiProdutos.ts';

const CAMPOS = [
    ['nomeProduto', 'Nome'], ['codProduto', 'Código'],
    ['precoCusto', 'Preço de custo'], ['precoVenda', 'Preço de venda'],
    ['quantEstoque', 'Estoque'], ['saidasInd', 'Saídas individuais'], ['saidasCombo', 'Saídas em combo'],
] as const;

type Props = { produto: Produto | null; aoSalvar: () => void; aoCancelar: () => void };

export function ProdutoForm({ produto, aoSalvar, aoCancelar }: Props) {
    const [valores, setValores] = useState<Record<string, string>>(() =>
        Object.fromEntries(CAMPOS.map(([k]) => [k, String(produto?.[k] ?? '')])));
    const [erros, setErros] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    async function salvar(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setErros([]);
        const dados = {
            nomeProduto: valores.nomeProduto.trim(),
            codProduto: valores.codProduto.trim(),
            precoCusto: Number(valores.precoCusto),
            precoVenda: Number(valores.precoVenda),
            quantEstoque: Number(valores.quantEstoque),
            saidasInd: Number(valores.saidasInd),
            saidasCombo: Number(valores.saidasCombo),
        };
        try {
            await (produto ? updateProduto(produto.id, dados) : createProduto(dados));
            aoSalvar();
        } catch (error) {
            setErros(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={salvar} className="rounded-card border border-line bg-surface p-5 text-sm">
            <h2 className="text-xl">{produto ? 'Alterar produto' : 'Novo produto'}</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {CAMPOS.map(([k, rotulo]) => {
                    const texto = k === 'nomeProduto' || k === 'codProduto';
                    return (
                        <FormCampos key={k} id={k} label={rotulo} required={!k.startsWith('saidas')}
                                    type={texto ? 'text' : 'number'} min={texto ? undefined : 0}
                                    step={k.startsWith('preco') ? '0.01' : texto ? undefined : '1'}
                                    value={valores[k]}
                                    onChange={(e) => setValores({ ...valores, [k]: e.target.value })} />
                    );
                })}
            </div>
            {erros.map((m) => <p key={m} role="alert" className="text-danger">{m}</p>)}
            <div className="mt-4 flex gap-2">
                <EnviarButton loading={loading} loadingText="Salvando..." className="rounded-field bg-brand px-4 py-2 font-semibold text-brand-ink">
                    Salvar produto
                </EnviarButton>
                <button type="button" onClick={aoCancelar} className="rounded-field border border-line-strong px-4 py-2">Cancelar</button>
            </div>
        </form>
    );
}
