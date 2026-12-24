import {useCallback, useEffect, useState} from 'react';
import {getErrorMessage} from '../../api/getErrorMessage.ts';
import {getAllUsers, type UserResumo} from './apiUsers.ts';
import { PencilLine } from 'lucide-react';
import {UserForm} from "./UserForm.tsx";

export function UsuariosPainel() {
    const [users, setUsers] = useState<UserResumo[] | null>(null);
    const [erros, setErros] = useState<string[]>([]);
    const [editando, setEditando] = useState<UserResumo | 'novo' | null>(null);

    const carregar = useCallback(() => {
        setErros([]);
        getAllUsers().then(setUsers).catch((e) => setErros(getErrorMessage(e)));
    }, []);
    useEffect(carregar, [carregar]);


    if (erros.length) return <p role="alert" className="text-danger">{erros.join(' ')}</p>;
    if (!users) return <p>Carregando usuários...</p>;

    return (
        <section className="space-y-4">

            {editando && (

                <UserForm key={editando === 'novo' ? 'novo' : editando.name}
                          user={editando === 'novo' ? null : editando}
                          aoCancelar={() => setEditando(null)}
                          aoSalvar={() => {
                              setEditando(null);
                              carregar();
                          }}
                />
            )}


            <div className="overflow-x-auto rounded-card border border-line bg-surface">
                <table className="w-full text-left text-sm [&_td]:p-3 [&_th]:p-3">
                    <thead className="bg-tint">
                    <tr>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Contato</th>
                        <th>Perfil</th>
                        <th className="text-center">Editar usuário</th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map((u) => (
                        <tr key={u.name} className="border-t border-line">
                            <td>{u.name}</td>
                            <td>{u.email}</td>
                            <td>{u.contato}</td>
                            <td>{u.role}</td>
                            <td className="flex justify-center whitespace-nowrap">
                                <PencilLine
                                    onClick={() => setEditando(u)}
                                    className="cursor-pointer rounded-sm text-link hover:text-focus"
                                />
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </section>

    );
}
