import { describe, expect, it} from 'vitest';
import { Email } from './email.vo.js';
import { InvalidEmailException } from '../../../application/exceptions/InvalidEmailException.js';

describe('Email', () => {
  it ('converte para minúsculas', () => {
      const email = Email.criarEmail('BRUNA@Exemplo.COM');

      expect(email.valor).toBe('bruna@exemplo.com');
  });

  it ('rejeita email sem @', () => {
      expect(() => Email.criarEmail('bruna.exemplo.com')).toThrow(
        InvalidEmailException,
      );
    });
}); 