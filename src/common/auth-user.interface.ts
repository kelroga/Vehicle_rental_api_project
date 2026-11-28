import { Role } from './enums';

export interface AuthUser {
  userId: number;
  email: string;
  role: Role;
}
