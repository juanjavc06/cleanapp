import { FilterQuery } from 'mongoose';
import { Account } from '../entities/account.entity';

export type AccountCursorQuery = {
  limit?: number;
  after?: string | null;
  filters?: FilterQuery<any>;
};

export type AccountCursorPage = {
  data: Account[];
  nextCursor: string | null;
};

export abstract class AccountRepository {
  abstract findAll(filter?: FilterQuery<any>): Promise<Account[]>;
  abstract findById(id: string): Promise<Account | null>;
  abstract create(data: any): Promise<Account>;
  abstract update(id: string, data: any): Promise<Account | null>;
  abstract delete(id: string): Promise<Account | null>;
  abstract findCursor(query: AccountCursorQuery): Promise<AccountCursorPage>;
}
