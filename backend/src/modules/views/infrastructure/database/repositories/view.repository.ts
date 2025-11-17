import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { View } from '../../../domain/entities/view.entity';
import { ViewRepository } from '../../../domain/repositories/view.repository';

@Injectable()
export class MongoViewRepository implements ViewRepository {
  constructor(@InjectModel('View') private readonly model: Model<any>) {}

  private toEntity(doc: any): View {
    if (!doc) return null as unknown as View;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return View.fromObject(obj);
  }

  async findAll(filter?: FilterQuery<any>): Promise<View[]> {
    const docs = await this.model.find(filter ?? {});
    return docs.map((d) => this.toEntity(d));
  }

  async findById(id: string): Promise<View | null> {
    const doc = await this.model.findById(id);
    return doc ? this.toEntity(doc) : null;
  }

  async create(data: any): Promise<View> {
    const created = new this.model(data);
    const saved = await created.save();
    return this.toEntity(saved);
  }

  async update(id: string, data: any): Promise<View | null> {
    const updated = await this.model.findByIdAndUpdate(id, data, { new: true });
    return updated ? this.toEntity(updated) : null;
  }

  async delete(id: string): Promise<View | null> {
    const deleted = await this.model.findByIdAndDelete(id);
    return deleted ? this.toEntity(deleted) : null;
  }
}
