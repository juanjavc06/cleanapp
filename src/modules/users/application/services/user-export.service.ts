import { Injectable } from '@nestjs/common';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { UserFiltersDto } from '../dto/user-filters.dto';
import { UserRepository } from '../../domain/repositories/user.repository';
import { User } from '../../domain/entities/user.entity';
import { stringify } from 'csv/sync';
import { ContentText, TDocumentDefinitions } from 'pdfmake/interfaces';
import { createPdf } from 'src/shared/resources/pdfmake';

@Injectable()
export class UserExportService {
  constructor(private readonly repository: UserRepository) { }

  private async loadData(query: PaginationQueryDto<UserFiltersDto>): Promise<User[]> {
    const { data } = await this.repository.findPaginated(query);
    return data;
  }

  async exportCSV(query: PaginationQueryDto<UserFiltersDto>): Promise<Buffer> {
    const data = await this.loadData(query);
    const records = data.map(u => ({
      name: u.name,
      familyName: u.familyName,
      email: u.email,
    }));
    const csv = stringify(records, { header: true });
    return Buffer.from(csv);
  }

  async exportXLS(query: PaginationQueryDto<UserFiltersDto>): Promise<Buffer> {
    const data = await this.loadData(query);
    const header = 'name\tfamilyName\temail\n';
    const rows = data
      .map(u => `${u.name}\t${u.familyName}\t${u.email}`)
      .join('\n');
    return Buffer.from(header + rows);
  }

/*  async exportPDF(query: PaginationQueryDto<UserFiltersDto>): Promise<Buffer> {
    const data = await this.loadData(query);

    const tableBody = [
      ['Name', 'Family Name', 'Email'],
      ...data.map(u => [u.name, u.familyName, u.email]),
    ];

    const filtersText: ContentText | undefined = query.filters
      ? {
        text: `Filtros: ${JSON.stringify(query.filters)}`,
        margin: [0, 0, 0, 10],
      }
      : undefined;

     const doc: TDocumentDefinitions = {
      defaultStyle: { font: 'DejaVu' },
      content: [
        { text: 'Usuarios', style: 'header' },
        ...(filtersText ? [filtersText] : []),
        { table: { body: tableBody } },
      ],
    };

    return createPdf(doc);
  } */
}
