import { Email } from './value_objects/email.vo.js';
import type { UserRole } from './value_objects/user-role.vo.js';

export type UserProps = {
  name: string;
  email: Email;
  password: string; // aqui vai o HASH da senha
  role: UserRole;
};

export class User {
  constructor(
    private readonly _id: string,
    private readonly _props: UserProps,
  ) {}

  // Definindo a regra de atualização na própria classe, ela tem a "responsabilidade" e regra de se alterar
  update(data: Partial<Pick<UserProps, 'name' | 'email' | 'password'>>) {
    if(data.name !== undefined) this._props.name = data.name;
    if(data.email !== undefined) this._props.email = data.email;
    if(data.password !== undefined) this._props.password = data.password;
  }


  get id(): string {
    return this._id;
  }
  get props(): UserProps {
    return this._props;
  }
}
