export type EventoSeguranca =
  | { evento: 'login_sucesso'; userId: string; ip: string; duracaoMs: number }
  | {
      evento: 'login_falhou';
      email: string;
      ip: string;
      motivo: 'usuario_inexistente' | 'senha_errada' | 'usuario_inativo';
      duracaoMs: number;
    }
  | { evento: 'login_bloqueado'; email: string; ip: string; tentarApos: number }
  | { evento: 'conta_sob_ataque'; email: string; falhas: number }
  | { evento: 'sessao_renovada'; userId: string; ip: string }
  | { evento: 'reuso_de_token'; userId: string; familyId: string; ip: string }
  | { evento: 'logout'; userId: string; ip: string };


export interface IRegistroSeguranca {
  registrar(evento: EventoSeguranca): void;
}

export const RegistroSeguranca = Symbol('RegistroSeguranca');
