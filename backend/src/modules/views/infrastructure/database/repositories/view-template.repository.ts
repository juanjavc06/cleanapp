import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ViewTemplate } from '../../../domain/entities/view-template.entity';
import { ViewTemplateRepository } from '../../../domain/repositories/view-template.repository';

@Injectable()
export class MongoViewTemplateRepository implements ViewTemplateRepository {
  constructor(@InjectModel('ViewTemplate') private readonly model: Model<any>) {}

  private toEntity(doc: any): ViewTemplate {
    if (!doc) return null as unknown as ViewTemplate;
    const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
    return ViewTemplate.fromObject(obj);
  }

  async findAll(): Promise<ViewTemplate[]> {
    const docs = await this.model.find();
    return docs.map((d) => this.toEntity(d));
  }

  async findById(id: string): Promise<ViewTemplate | null> {
    const doc = await this.model.findById(id);
    return doc ? this.toEntity(doc) : null;
  }

  async create(data: any): Promise<ViewTemplate> {
    const created = new this.model(data);
    const saved = await created.save();
    return this.toEntity(saved);
  }

  async update(id: string, data: any): Promise<ViewTemplate | null> {
    const updated = await this.model.findByIdAndUpdate(id, data, { new: true });
    return updated ? this.toEntity(updated) : null;
  }

  async delete(id: string): Promise<ViewTemplate | null> {
    const deleted = await this.model.findByIdAndDelete(id);
    return deleted ? this.toEntity(deleted) : null;
  }
}
