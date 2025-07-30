import { Injectable } from '@nestjs/common';
import { CreateFieldTemplateDto } from '../dto/create-field-template.dto';
import { UpdateFieldTemplateDto } from '../dto/update-field-template.dto';
import { FieldTemplateRepository } from '../../domain/repositories/field-template.repository';
import { FieldTemplate } from '../../domain/entities/field-template.entity';

@Injectable()
export class FieldTemplateService {
  constructor(private readonly repository: FieldTemplateRepository) {}

  create(dto: CreateFieldTemplateDto): Promise<FieldTemplate> {
    return this.repository.create(FieldTemplate.create({ ...dto }));
  }

  findAll(): Promise<FieldTemplate[]> {
    return this.repository.findAll();
  }

  findById(id: string): Promise<FieldTemplate | null> {
    return this.repository.findById(id);
  }

  update(id: string, dto: UpdateFieldTemplateDto): Promise<FieldTemplate | null> {
    return this.repository.update(id, dto);
  }

  delete(id: string): Promise<FieldTemplate | null> {
    return this.repository.delete(id);
  }
}
