import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../../api/getErrorMessage';
import { useAuth } from '../../features/auth/useAuth';
import { LoginCard } from './LoginCard';
import {AlternarTema} from "../../components/ui/AlternarTema.tsx";
import {Atmosfera} from "../../components/layouts/Atmosfera.tsx";
import SocialIcons from "../../components/layouts/SocialIcons.tsx";

export const LoginPage = () => {

    const [error, setError] = useState<string[]>([]);

    const { login, sessaoExpirada } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const cadastroOk = (location.state as { cadastroOk?: boolean } | null)
        ?.cadastroOk;

    async function processarLogin(email: string, password: string) {

        setError([]);

        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <section className="min-h-dvh bg-tint-strong">
            <div className="relative flex flex-col min-h-dvh overflow-hidden bg-tint-strong">

                <div className="mx-4 mt-4 flex justify-end">
                    <AlternarTema />
                </div>

                <Atmosfera className="pointer-events-none absolute inset-0"/>

                {/* div principal de conteúdo*/}
                <div className="
                    relative p-8
                    lg:flex lg:flex-row-reverse lg:items-center lg:my-auto
                ">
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

                    <LoginCard
                        noEnvio={processarLogin}
                        errosServidor={error}
                        sessaoExpirada={sessaoExpirada}
                        cadastroOk={cadastroOk}
                    />

                    {/*div dos textos*/}
                    <div className="w-full mt-12 ">
                        <h1 className="
                            text-2xl font-black hidden
                            lg:flex
                        ">
                            <span className="mr-2.5
                                bg-linear-to-r
                                from-red-700 via-red-500 to-red-400
                                bg-clip-text text-transparent
                            ">
                                BOLTZ
                            </span>
                            PERFORMANCE
                        </h1>

                        <div>
                            <h2 className="text-6xl my-8 w-96">
                                ENERGIA QUE NÃO
                                <span className="ml-2.5 text-focus">
                                ACABA
                            </span>
                            </h2>
                            <p className="w-80">
                                Produtos para quem treina de verdade. Entre e continua sua evolução.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 mt-auto flex justify-center my-5">
                    <SocialIcons/>
                </div>
            </div>


        </section>
    );
};