import { Controller, Post, Get, Patch, Delete, Param, Body, Query } from '@nestjs/common'
import { IncidentService } from '../../application/services/incident.service'
import { Incident } from '../../domain/entities/incident.entity'
import { IncidentProps, IncidentUpdateProps } from '../../domain/interfaces/incident-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Controller('incidents')
export class IncidentController {
  constructor(private readonly service: IncidentService) {}

  @Post()
  async create(@Body() dto: IncidentProps): Promise<Incident> { return this.service.create(dto) }

  @Get()
  async list(@Query() q: PaginationQueryDto<any>): Promise<PaginatedResult<Incident>> { return this.service.list(q) }

  @Get(':id')
  async get(@Param('id') id: string): Promise<Incident> { return this.service.getById(id) }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: IncidentUpdateProps): Promise<Incident> { return this.service.update(id, dto) }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<Incident> { return this.service.remove(id) }
}
