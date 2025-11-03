import { FilterQuery } from 'mongoose';
import { Lead } from '../entities/lead.entity';

export type LeadCursorQuery = {
  limit?: number;
  after?: string | null;
  filters?: FilterQuery<any>;
};

export type LeadCursorPage = {
  data: Lead[];
  nextCursor: string | null;
};

export abstract class LeadRepository {
  abstract findAll(filter?: FilterQuery<any>): Promise<Lead[]>;
  abstract findById(id: string): Promise<Lead | null>;
  abstract create(data: any): Promise<Lead>;
  abstract update(id: string, data: any): Promise<Lead | null>;
  abstract delete(id: string): Promise<Lead | null>;
  abstract findCursor(query: LeadCursorQuery): Promise<LeadCursorPage>;
}
