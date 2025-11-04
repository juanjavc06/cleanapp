import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Account } from '../../../domain/entities/account.entity';
import { AccountCursorPage, AccountCursorQuery, AccountRepository } from '../../../domain/repositories/account.repository';

@Injectable()
export class MongoAccountRepository implements AccountRepository {
  constructor(@InjectModel('Account') private readonly model: Model<any>) {}

  private toEntity(doc: any): Account {
    if (!doc) return null as unknown as Account;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return Account.fromObject(obj);
  }

  async findAll(): Promise<Account[]> {
    const docs = await this.model.find();
    return docs.map((d) => this.toEntity(d));
  }

  async findById(id: string): Promise<Account | null> {
    const doc = await this.model.findById(id);
    return doc ? this.toEntity(doc) : null;
  }

  async create(data: any): Promise<Account> {
    const created = new this.model(data);
    const saved = await created.save();
    return this.toEntity(saved);
  }

  async update(id: string, data: any): Promise<Account | null> {
    const updated = await this.model.findByIdAndUpdate(id, data, { new: true });
    return updated ? this.toEntity(updated) : null;
  }

  async delete(id: string): Promise<Account | null> {
    const deleted = await this.model.findByIdAndDelete(id);
    return deleted ? this.toEntity(deleted) : null;
  }

  async findCursor(query: AccountCursorQuery): Promise<AccountCursorPage> {
    const { limit = 10, after, filters = {} } = query;

    const mongoFilters: any = { ...filters };
    if (after) {
      mongoFilters._id = { $gt: new Types.ObjectId(after) };
    }

    const docs = await this.model
      .find(mongoFilters)
      .sort({ _id: 1 })
      .limit(limit);

    const data = docs.map((d) => this.toEntity(d));
    const nextCursor = data.length === limit ? String(data[data.length - 1]._id) : null;

    return { data, nextCursor };
  }
}
