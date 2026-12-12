import {Injectable} from "@nestjs/common";
import {compare, hash } from "bcrypt";
import {IPasswordHasher} from "../../application/ports/PasswordHasher.js";

@Injectable()
export class BcryptPasswordHasher implements IPasswordHasher {
  hash(plain: string): Promise<string> {
    return hash(plain, 10);
  }

  comparar(plain: string, hashed: string): Promise<boolean> {
      return compare(plain, hashed);
  }
}