import { ForbiddenException } from '@nestjs/common';
import { AuthUser } from './auth-user.interface';
import { Role } from './enums';

export function assertSelfOrAdmin(user: AuthUser, ownerId: number): void {
  if (user.role !== Role.Admin && user.userId !== ownerId) {
    throw new ForbiddenException('You can only access your own records.');
  }
}
