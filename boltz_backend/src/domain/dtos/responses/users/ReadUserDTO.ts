import type { UserRole } from '../../../entities/value_objects/user-role.vo.js';

export type UserResponseDTO = {
  id: string;
  name: string;
  email: string;
  contato: string;
  role: UserRole;
};
