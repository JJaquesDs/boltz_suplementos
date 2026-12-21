import type { IUserRepository } from '../../src/domain/repositories/users/UserRepository.js';
import { User } from '../../src/domain/entities/User.js';
import { Email } from '../../src/domain/entities/value_objects/email.vo.js';

export class InMemoryUserRepository implements IUserRepository {

  public items: User[] = [];

  async findById(id: string) {
    return this.items.find((u) => u.id === id) ?? null;
  }

  async findByEmail(email:Email) {
    return this.items.find((u) => u.props.email.valor === email.valor) ?? null;
  }

  async create(user: User) {
    this.items.push(user);
  }

  async update(user:User){
    const index = this.items.findIndex((u) => u.id === user.id);

    // se o índice foi encontrado na lista, pois se não foi o índice vale '-1'
    if (index >= 0) this.items[index] = user;
  }

  async delete(id: string) {

    //cria uma lista que contém todos os ids menos o informado
    this.items = this.items.filter((u) => u.id !== id);
  }

}