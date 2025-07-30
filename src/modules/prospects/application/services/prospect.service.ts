import { Injectable } from '@nestjs/common';
import { CreateProspectDto } from '../dto/create-prospect.dto';
import { UpdateProspectDto } from '../dto/update-prospect.dto';
import { ProspectRepository } from '../../domain/repositories/prospect.repository';
import { Prospect } from '../../domain/entities/prospect.entity';

@Injectable()
export class ProspectService {
  constructor(private readonly repository: ProspectRepository) {}

  create(dto: CreateProspectDto): Promise<Prospect> {
    return this.repository.create(Prospect.create({ ...dto }));
  }

  findAll(): Promise<Prospect[]> {
    return this.repository.findAll();
  }

  findById(id: string): Promise<Prospect | null> {
    return this.repository.findById(id);
  }

  update(id: string, dto: UpdateProspectDto): Promise<Prospect | null> {
    return this.repository.update(id, dto);
  }

  delete(id: string): Promise<Prospect | null> {
    return this.repository.delete(id);
  }
}
