import { useCallback, useMemo, useState } from 'react';
import {getErrorMessage} from "../../../api/getErrorMessage.ts";

export function useSelecaoExclusao(
    idsDisponiveis: string[],
    excluirItem: (id: string) => Promise<void>,
    aoConcluir: () => void,
    onErro: (msgs: string[]) => void
) {
    const [ativo, setAtivo] = useState(false);
    const [selecionados, setSelecionados] = useState<string[]>([]);
    const [excluindo, setExcluindo] = useState(false);

    const todosSelecionados = useMemo(
        () => idsDisponiveis.length > 0 && idsDisponiveis.every((id) => selecionados.includes(id)),
        [idsDisponiveis, selecionados]
    );

    const cancelar = useCallback(() => {
        setAtivo(false);
        setSelecionados([]);
    }, []);

    const alternar = useCallback((id: string) => {
        setSelecionados((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }, []);

    const alternarTodos = useCallback(() => {
        setSelecionados(todosSelecionados ? [] : idsDisponiveis);
    }, [todosSelecionados, idsDisponiveis]);

    const executarOuAtivar = useCallback(async () => {
        if (!ativo) return setAtivo(true);
        if (!selecionados.length) return onErro(['Selecione ao menos um produto para excluir.']);
        if (!window.confirm(`Deseja excluir ${selecionados.length} produto(s) selecionado(s)?`)) return;

        setExcluindo(true);
        onErro([]);

        const resultados = await Promise.allSettled(selecionados.map(excluirItem));
        const falhas: string[] = [];
        const pendentes: string[] = [];

        resultados.forEach((res, i) => {
            if (res.status === 'rejected') {
                pendentes.push(selecionados[i]);
                falhas.push(...getErrorMessage(res.reason));
            }
        });

        setSelecionados(pendentes);
        if (falhas.length) onErro(Array.from(new Set(falhas)));
        else setAtivo(false);

        setExcluindo(false);
        aoConcluir();
    }, [ativo, selecionados, excluirItem, aoConcluir, onErro]);

    return { ativo, selecionados, excluindo, todosSelecionados, cancelar, alternar, alternarTodos, executarOuAtivar };
}