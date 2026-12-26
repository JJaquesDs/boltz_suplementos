export type UserRole = 'SUPERUSER' | 'ADMIN' | 'MANAGER' | 'USER';

// espelha exatamente o UserResponseDTO do backend (concordância de tipos)
export type User = {
    id: string;
    name: string;
    email: string;
    contato: string;
    role: UserRole;
};