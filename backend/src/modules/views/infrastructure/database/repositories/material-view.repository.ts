import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MaterialView } from '../../../domain/entities/material-view.entity';
import { MaterialViewRepository } from '../../../domain/repositories/material-view.repository';

@Injectable()
export class MongoMaterialViewRepository implements MaterialViewRepository {
  constructor(@InjectModel('MaterialView') private readonly model: Model<any>) {}

  private toEntity(doc: any): MaterialView {
    if (!doc) return null as unknown as MaterialView;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return MaterialView.fromObject(obj);
  }

  async findAll(): Promise<MaterialView[]> {
    const docs = await this.model.find();
    return docs.map((d) => this.toEntity(d));
  }

  async findById(id: string): Promise<MaterialView | null> {
    const doc = await this.model.findById(id);
    return doc ? this.toEntity(doc) : null;
  }

  async create(data: any): Promise<MaterialView> {
    const created = new this.model(data);
    const saved = await created.save();
    return this.toEntity(saved);
  }

  async update(id: string, data: any): Promise<MaterialView | null> {
    const updated = await this.model.findByIdAndUpdate(id, data, { new: true });
    return updated ? this.toEntity(updated) : null;
  }

  async delete(id: string): Promise<MaterialView | null> {
    const deleted = await this.model.findByIdAndDelete(id);
    return deleted ? this.toEntity(deleted) : null;
  }
}
