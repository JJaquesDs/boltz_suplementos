import { UserRole } from '../entities/value_objects/user-role.vo.js';

export type AuthenticatedActor = {
  id: string,
  role: UserRole;
}