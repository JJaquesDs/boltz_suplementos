import { useEffect, useState } from 'react';
import { getErrorMessage } from '../../api/getErrorMessage.ts';
import { getAllUsers, type UserResumo } from './apiUsers.ts';

export function UsuariosPainel() {
    const [users, setUsers] = useState<UserResumo[] | null>(null);
    const [erros, setErros] = useState<string[]>([]);

    useEffect(() => {
        getAllUsers().then(setUsers).catch((e) => setErros(getErrorMessage(e)));
    }, []);

    if (erros.length) return <p role="alert" className="text-danger">{erros.join(' ')}</p>;
    if (!users) return <p>Carregando usuários...</p>;

    return (
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
            <table className="w-full text-left text-sm [&_td]:p-3 [&_th]:p-3">
                <thead className="bg-tint"><tr><th>Nome</th><th>Email</th><th>Contato</th><th>Perfil</th></tr></thead>
                <tbody>
                {users.map((u) => (
                    <tr key={u.id} className="border-t border-line">
                        <td>{u.name}</td><td>{u.email}</td><td>{u.contato}</td><td>{u.role}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
