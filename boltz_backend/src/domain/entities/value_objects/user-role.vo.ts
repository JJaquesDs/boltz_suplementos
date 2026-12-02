export const UserRoleVo = {

  SUPERUSER: "SUPERUSER",
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  USER: "USER",

} as const;

export type UserRole = (typeof UserRoleVo) [keyof typeof UserRoleVo];