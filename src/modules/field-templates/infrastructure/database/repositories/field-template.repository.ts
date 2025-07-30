import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FieldTemplate } from '../../../domain/entities/field-template.entity';
import { FieldTemplateRepository } from '../../../domain/repositories/field-template.repository';

@Injectable()
export class MongoFieldTemplateRepository implements FieldTemplateRepository {
  constructor(@InjectModel('FieldTemplate') private model: Model<FieldTemplate>) {}

  create(template: FieldTemplate): Promise<FieldTemplate> {
    const created = new this.model(template);
    return created.save();
  }

  findAll(): Promise<FieldTemplate[]> {
    return this.model.find();
  }

  findById(id: string): Promise<FieldTemplate | null> {
    return this.model.findById(id);
  }

  update(id: string, data: Partial<FieldTemplate>): Promise<FieldTemplate | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  delete(id: string): Promise<FieldTemplate | null> {
    return this.model.findByIdAndDelete(id);
  }
}
