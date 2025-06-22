import { Injectable } from '@nestjs/common';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { UserFiltersDto } from '../dto/user-filters.dto';
import { UserRepository } from '../../domain/repositories/user.repository';
import { User } from '../../domain/entities/user.entity';

@Injectable()
export class UserExportService {
  constructor(private readonly repository: UserRepository) {}

  private async loadData(query: PaginationQueryDto<UserFiltersDto>): Promise<User[]> {
    const { data } = await this.repository.findPaginated(query);
    return data;
  }

  async exportCSV(query: PaginationQueryDto<UserFiltersDto>): Promise<Buffer> {
    const data = await this.loadData(query);
    const header = 'name,familyName,email\n';
    const rows = data
      .map(u => `${u.name},${u.familyName},${u.email}`)
      .join('\n');
    return Buffer.from(header + rows);
  }

  async exportXLS(query: PaginationQueryDto<UserFiltersDto>): Promise<Buffer> {
    const data = await this.loadData(query);
    const header = 'name\tfamilyName\temail\n';
    const rows = data
      .map(u => `${u.name}\t${u.familyName}\t${u.email}`)
      .join('\n');
    return Buffer.from(header + rows);
  }

  async exportPDF(query: PaginationQueryDto<UserFiltersDto>): Promise<Buffer> {
    const data = await this.loadData(query);
    const content = data
      .map(u => `${u.name} ${u.familyName} - ${u.email}`)
      .join('\n');
    return Buffer.from(content);
  }
}
