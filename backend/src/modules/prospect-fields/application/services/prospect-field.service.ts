import { Injectable } from '@nestjs/common';
import { CreateProspectFieldDto } from '../dto/create-prospect-field.dto';
import { UpdateProspectFieldDto } from '../dto/update-prospect-field.dto';
import { ProspectFieldRepository } from '../../domain/repositories/prospect-field.repository';
import { ProspectField } from '../../domain/entities/prospect-field.entity';

@Injectable()
export class ProspectFieldService {
  constructor(private readonly repository: ProspectFieldRepository) {}

  create(dto: CreateProspectFieldDto): Promise<ProspectField> {
    return this.repository.create(ProspectField.create({ ...dto }));
  }

  findAll(): Promise<ProspectField[]> {
    return this.repository.findAll();
  }

  findById(id: string): Promise<ProspectField | null> {
    return this.repository.findById(id);
  }

  update(id: string, dto: UpdateProspectFieldDto): Promise<ProspectField | null> {
    return this.repository.update(id, dto);
  }

  delete(id: string): Promise<ProspectField | null> {
    return this.repository.delete(id);
  }
}
