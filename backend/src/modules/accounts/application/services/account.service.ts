import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Account } from '../../domain/entities/account.entity';
import { AccountCursorPage, AccountCursorQuery, AccountRepository } from '../../domain/repositories/account.repository';

@Injectable()
export class AccountService {
  constructor(
    private readonly repo: AccountRepository,
    @InjectModel('Project') private readonly projectModel: Model<any>,
    @InjectModel('User') private readonly userModel: Model<any>,
  ) {}

  private async ensureProject(project_id: string) {
    const exists = await this.projectModel.exists({ _id: project_id });
    if (!exists) throw new NotFoundException(`Project ${project_id} not found`);
  }

  private async ensureUser(user_id: string) {
    const exists = await this.userModel.exists({ _id: user_id });
    if (!exists) throw new NotFoundException(`User ${user_id} not found`);
  }

  async findCursor(query: AccountCursorQuery): Promise<AccountCursorPage> {
    return this.repo.findCursor(query);
  }

  findById(id: string): Promise<Account | null> {
    return this.repo.findById(id);
  }

  async create(data: any): Promise<Account> {
    await this.ensureProject(data.project_id);
    await this.ensureUser(data.user_id);
    return this.repo.create(data);
  }

  async update(id: string, data: any): Promise<Account | null> {
    if (data.project_id) await this.ensureProject(data.project_id);
    if (data.user_id) await this.ensureUser(data.user_id);
    return this.repo.update(id, data);
  }

  async delete(id: string): Promise<Account | null> {
    return this.repo.delete(id);
  }
}
