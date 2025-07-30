import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProspectField } from '../../../domain/entities/prospect-field.entity';
import { ProspectFieldRepository } from '../../../domain/repositories/prospect-field.repository';

@Injectable()
export class MongoProspectFieldRepository implements ProspectFieldRepository {
  constructor(@InjectModel('ProspectField') private model: Model<ProspectField>) {}

  create(field: ProspectField): Promise<ProspectField> {
    const created = new this.model(field);
    return created.save();
  }

  findAll(): Promise<ProspectField[]> {
    return this.model.find();
  }

  findById(id: string): Promise<ProspectField | null> {
    return this.model.findById(id);
  }

  update(id: string, data: Partial<ProspectField>): Promise<ProspectField | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  delete(id: string): Promise<ProspectField | null> {
    return this.model.findByIdAndDelete(id);
  }
}
