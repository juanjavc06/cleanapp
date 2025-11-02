import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Prospect } from '../../../domain/entities/prospect.entity';
import { ProspectRepository } from '../../../domain/repositories/prospect.repository';

@Injectable()
export class MongoProspectRepository implements ProspectRepository {
  constructor(@InjectModel('Prospect') private model: Model<Prospect>) {}

  create(prospect: Prospect): Promise<Prospect> {
    const created = new this.model(prospect);
    return created.save();
  }

  findAll(): Promise<Prospect[]> {
    return this.model.find();
  }

  findById(id: string): Promise<Prospect | null> {
    return this.model.findById(id);
  }

  update(id: string, data: Partial<Prospect>): Promise<Prospect | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true });
  }

  delete(id: string): Promise<Prospect | null> {
    return this.model.findByIdAndDelete(id);
  }
}
