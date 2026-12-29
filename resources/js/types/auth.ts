export type UserRole =
    | 'Developer'
    | 'Supreme'
    | 'Manager'
    | 'Executive'
    | 'Data Controller';

export const USER_ROLES: UserRole[] = [
    'Developer',
    'Supreme',
    'Manager',
    'Executive',
    'Data Controller',
];

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    employeeId: string | null;
    role: UserRole;
    department: string | null;
    initials: string;
}

export interface AuthProps {
    user: AuthUser | null;
    modules: string[];
}
