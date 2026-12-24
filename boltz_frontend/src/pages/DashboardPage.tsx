import { useState } from 'react';
import { useAuth } from '../features/auth/useAuth.ts';
import { AlternarTema } from '../components/ui/AlternarTema.tsx';
import { ProdutosPainel } from '../features/produtos/ProdutosPainel.tsx'
import {UsuariosPainel} from "../features/users/UsuariosPainel.tsx";

export function DashboardPage() {

    const { user, logout } = useAuth();

    const [aba, setAba] = useState<
        'Produtos' |
        'Usuários'>
    ('Produtos');

    const podeAdministrar = user?.role === 'ADMIN' || user?.role === 'SUPERUSER';

    return (
        <main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-8">
            <header className="
                flex flex-wrap items-center justify-between
                gap-3 border-b-2 border-brand pb-4 mb-6 md:mb-10"
            >
                <div>
                    <h1 className="text-3xl font-black mb-2">
                        Painel
                        <span className="ml-2 bg-linear-to-r
                        from-red-700 via-red-500 to-red-400
                        bg-clip-text text-transparent
                        ">
                            BOLTZ
                        </span>
                    </h1>
                    <p className="text-sm text-ink-muted">Olá, {user?.name}</p>
                </div>
                <div className="flex gap-2">
                    <AlternarTema />

                    {/* Botão Sair */}
                    <button
                        onClick={() => logout()}
                        className="px-4 py-2 text-sm cursor-pointer
                        rounded-field border border-line-strong
                        hover:bg-tint hover:text-focus hover:border-tint
                        "
                    >
                        Sair
                    </button>
                </div>
            </header>

            {!podeAdministrar ? <p>Sua conta não tem acesso ao painel administrativo.</p> : (<>
                <nav className="flex gap-2">

                    {(['Produtos', 'Usuários'] as const).map((nome) => (
                        //botão trocar aba produtos/usuários
                        <button
                            key={nome}
                            onClick={() => setAba(nome)}
                            aria-current={aba === nome ? 'page' : undefined}
                            className={
                                `rounded-field px-4 py-2 text-sm font-semibold
                                cursor-pointer hover:bg-raised hover:text-ink
                                ${aba === nome ? 'bg-tint-strong' : 'text-ink-muted'}`
                            }
                        >
                            {nome}
                        </button>
                    ))}
                </nav>
                {aba === 'Produtos' ? <ProdutosPainel /> : <UsuariosPainel/>}
            </>)}
        </main>
    );
}
