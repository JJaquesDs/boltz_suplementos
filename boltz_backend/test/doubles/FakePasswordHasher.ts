import type { IPasswordHasher } from '../../src/application/ports/PasswordHasher.js';

export class FakePasswordHasher implements IPasswordHasher{

  async hash(simple: string) {
    return `hashed: ${simple}`;
  }

  async comparar(simple: string, hashed: string){
    return hashed === `hashed:${simple}`;
  }

}