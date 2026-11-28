import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { Role } from '../common/enums';
import { AuthUser } from '../common/auth-user.interface';
import { assertSelfOrAdmin } from '../common/access.util';
import { RentalRequest } from '../rental-requests/rental-request.entity';

export const BCRYPT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(RentalRequest) private readonly rentals: Repository<RentalRequest>,
  ) {}

  async register(dto: CreateUserDto): Promise<User> {
    await this.ensureEmailIsFree(dto.email);
    const user = this.users.create({
      fullName: dto.fullName,
      email: dto.email,
      password: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
      role: Role.Customer, 
    });
    const saved = await this.users.save(user);
    return this.findById(saved.userId);
  }

  findAll(): Promise<User[]> {
    return this.users.find({ order: { userId: 'ASC' } });
  }

  async findById(id: number): Promise<User> {
    const user = await this.users.findOne({ where: { userId: id } });
    if (!user) throw new NotFoundException(`No user exists with ID ${id}.`);
    return user;
  }

  async findOne(id: number, actor: AuthUser): Promise<User> {
    assertSelfOrAdmin(actor, id);
    return this.findById(id);
  }

  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.users
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async update(id: number, dto: UpdateUserDto, actor: AuthUser): Promise<User> {
    assertSelfOrAdmin(actor, id);
    const user = await this.findById(id);

    if (dto.role !== undefined && actor.role !== Role.Admin) {
      throw new ForbiddenException('Only administrators can change a user role.');
    }
    if (dto.role !== undefined && actor.userId === id && dto.role !== Role.Admin) {
      throw new BadRequestException('Administrators cannot remove their own Admin role.');
    }
    if (dto.email && dto.email !== user.email) await this.ensureEmailIsFree(dto.email);
    if (dto.fullName === undefined && dto.email === undefined && dto.role === undefined) {
      throw new BadRequestException('Provide at least one field to update: fullName, email or role.');
    }

    await this.users.update(id, {
      ...(dto.fullName !== undefined && { fullName: dto.fullName }),
      ...(dto.email !== undefined && { email: dto.email }),
      ...(dto.role !== undefined && { role: dto.role }),
    });
    return this.findById(id);
  }

  async changePassword(id: number, dto: ChangePasswordDto, actor: AuthUser): Promise<void> {
    if (actor.userId !== id) throw new ForbiddenException('You can only change your own password.');
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.userId = :id', { id })
      .getOne();
    if (!user) throw new NotFoundException(`No user exists with ID ${id}.`);

    const matches = await bcrypt.compare(dto.currentPassword, user.password);
    if (!matches) throw new UnauthorizedException('Current password is incorrect.');

    await this.users.update(id, { password: await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS) });
  }

  async remove(id: number, actor: AuthUser): Promise<void> {
    if (actor.userId === id) throw new BadRequestException('Administrators cannot delete their own account.');
    await this.findById(id);
    const count = await this.rentals.count({ where: { userId: id } });
    if (count > 0) {
      throw new ConflictException(
        `User ${id} has ${count} rental request(s) and cannot be deleted while that history exists.`,
      );
    }
    await this.users.delete(id);
  }

  private async ensureEmailIsFree(email: string) {
    const exists = await this.users.exist({ where: { email } });
    if (exists) throw new ConflictException('An account with this email already exists.');
  }
}
