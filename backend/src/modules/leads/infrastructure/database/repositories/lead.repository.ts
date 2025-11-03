import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Lead } from '../../../domain/entities/lead.entity';
import { LeadCursorPage, LeadCursorQuery, LeadRepository } from '../../../domain/repositories/lead.repository';

@Injectable()
export class MongoLeadRepository implements LeadRepository {
  constructor(@InjectModel('Lead') private readonly model: Model<any>) {}

  private toEntity(doc: any): Lead {
    if (!doc) return null as unknown as Lead;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return Lead.fromObject(obj);
  }

  async findAll(): Promise<Lead[]> {
    const docs = await this.model.find();
    return docs.map((d) => this.toEntity(d));
  }

  async findById(id: string): Promise<Lead | null> {
    const doc = await this.model.findById(id);
    return doc ? this.toEntity(doc) : null;
  }

  async create(data: any): Promise<Lead> {
    const created = new this.model(data);
    const saved = await created.save();
    return this.toEntity(saved);
  }

  async update(id: string, data: any): Promise<Lead | null> {
    const updated = await this.model.findByIdAndUpdate(id, data, { new: true });
    return updated ? this.toEntity(updated) : null;
  }

  async delete(id: string): Promise<Lead | null> {
    const deleted = await this.model.findByIdAndDelete(id);
    return deleted ? this.toEntity(deleted) : null;
  }

  async findCursor(query: LeadCursorQuery): Promise<LeadCursorPage> {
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
