import { Controller, Post, Get, Patch, Delete, Param, Body, Query } from '@nestjs/common'
import { ServiceCategoryService } from '../../application/services/service-category.service'
import { ServiceCategory } from '../../domain/entities/service-category.entity'
import { ServiceCategoryProps, ServiceCategoryUpdateProps } from '../../domain/interfaces/service-category-props.interface'
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto'
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto'

@Controller('service-categories')
export class ServiceCategoryController {
  constructor(private readonly service: ServiceCategoryService) {}

  @Post()
  async create(@Body() dto: ServiceCategoryProps): Promise<ServiceCategory> {
    return this.service.create(dto)
  }

  @Get()
  async list(@Query() q: PaginationQueryDto<any>): Promise<PaginatedResult<ServiceCategory>> {
    return this.service.list(q)
  }

  @Get(':id')
  async get(@Param('id') id: string): Promise<ServiceCategory> {
    return this.service.getById(id)
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: ServiceCategoryUpdateProps): Promise<ServiceCategory> {
    return this.service.update(id, dto)
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<ServiceCategory> {
    return this.service.remove(id)
  }
}
