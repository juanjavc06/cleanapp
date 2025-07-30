import { Injectable } from '@nestjs/common';
import { CreateCustomFieldDto } from '../dto/create-custom-field.dto';
import { UpdateCustomFieldDto } from '../dto/update-custom-field.dto';
import { CustomFieldRepository } from '../../domain/repositories/custom-field.repository';
import { CustomField } from '../../domain/entities/custom-field.entity';

@Injectable()
export class CustomFieldService {
  constructor(private readonly repository: CustomFieldRepository) {}

  create(dto: CreateCustomFieldDto): Promise<CustomField> {
    return this.repository.create(CustomField.create({ ...dto }));
  }

  findAll(): Promise<CustomField[]> {
    return this.repository.findAll();
  }

  findById(id: string): Promise<CustomField | null> {
    return this.repository.findById(id);
  }

  update(id: string, dto: UpdateCustomFieldDto): Promise<CustomField | null> {
    return this.repository.update(id, dto);
  }

  delete(id: string): Promise<CustomField | null> {
    return this.repository.delete(id);
  }
}
