import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {createUser} from '../../features/users/apiUsers.ts'
import { getErrorMessage } from '../../api/getErrorMessage';
import {AlternarTema} from "../../components/ui/AlternarTema.tsx";
import CadastroCard from "./CadastroCard.tsx";

export const CadastroPage = () => {

    const [error, setError] = useState<string[]>([]);

    const navigate = useNavigate();

    async function processarCadastro(
        nome: string,
        email: string,
        contato: string,
        password: string,
    ) {

        setError([]);

        try {
            await createUser({
                name: nome,
                email,
                contato,
                password,
            });
            navigate('/dashboard');
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <section>
            {/* botão alterar tema*/}
            <div className="mx-4 mt-4 flex justify-end">
                <AlternarTema />
            </div>

            {/* sessão de conteúdo*/}
            <div className="p-8">

                <h1 className="text-3xl font-black lg:hidden ">
                        <span className="mr-2.5
                        bg-linear-to-r
                        from-red-700 via-red-500 to-red-400
                        bg-clip-text text-transparent
                        ">
                            BOLTZ
                        </span>
                    PERFORMANCE
                </h1>

                <CadastroCard
                    noEnvio={processarCadastro}
                    errosServidor={error}
                />
            </div>
        </section>
    )

}