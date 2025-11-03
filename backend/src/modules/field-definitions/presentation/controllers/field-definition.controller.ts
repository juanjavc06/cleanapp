import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { FieldDefinitionService } from '../../application/services/field-definition.service';
import { CreateFieldDefinitionDto } from '../../application/dto/create-field-definition.dto';
import { UpdateFieldDefinitionDto } from '../../application/dto/update-field-definition.dto';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';
import { FieldDefinition } from '../../domain/entities/field-definition.entity';

@Controller('field-definitions')
export class FieldDefinitionController {
  constructor(private readonly service: FieldDefinitionService) {}

  @Get()
  findAll(): Promise<FieldDefinition[]> {
    return this.service.findAll();
  }

  @Post('')
  getPaginated(@Body() query: PaginationQueryDto<any>): Promise<PaginatedResult<FieldDefinition>> {
    return this.service.getPaginated(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<FieldDefinition | null> {
    return this.service.findById(id);
  }

  @Post('create')
  create(@Body() dto: CreateFieldDefinitionDto): Promise<FieldDefinition> {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateFieldDefinitionDto): Promise<FieldDefinition | null> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<FieldDefinition | null> {
    return this.service.delete(id);
  }
}
