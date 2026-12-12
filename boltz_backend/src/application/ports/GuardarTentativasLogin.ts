export type FalhaInstantanea = {
  // falhas dentro da janela
  contador: number;

  // instantes da falha mais antiga
  maisAntigo: number | null;
};

export interface IGuardarTentativasLogin {
  // Resgata o erro
  registrarFalhas(key: string): Promise<void>;

  // Pega o erro pela chave e pela janela de milliseconds
  getFalhas(key: string, janelaMs: number): Promise<FalhaInstantanea>;

  // varredura das chaves
  reset(key: string): Promise<void>;
}

export const GuardarTentativasLogin = Symbol('GuardarTentativasLogin');
