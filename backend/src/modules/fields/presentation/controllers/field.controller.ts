import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { FieldService } from '../../application/services/field.service';
import { CreateFieldDto } from '../../application/dto/create-field.dto';
import { UpdateFieldDto } from '../../application/dto/update-field.dto';
import { PaginationQueryDto } from 'src/shared/application/dtos/pagination-query.dto';
import { PaginatedResult } from 'src/shared/application/dtos/paginationMeta.dto';

@Controller('fields')
export class FieldController {
  constructor(private readonly service: FieldService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post('')
  getPaginated(@Body() query: PaginationQueryDto<any>): Promise<PaginatedResult<any>> {
    return this.service.getPaginated(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.findById(id);
  }

  @Post('create')
  create(@Body() dto: CreateFieldDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateFieldDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.delete(id);
  }
}
