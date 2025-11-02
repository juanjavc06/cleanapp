import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { FieldTemplateService } from '../../application/services/field-template.service';
import { CreateFieldTemplateDto } from '../../application/dto/create-field-template.dto';
import { UpdateFieldTemplateDto } from '../../application/dto/update-field-template.dto';
import { ParseObjectIdPipe } from '@nestjs/mongoose';

@Controller('field-templates')
export class FieldTemplateController {
  constructor(private readonly service: FieldTemplateService) {}

  @Get('')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.findById(id);
  }

  @Post('')
  create(@Body() dto: CreateFieldTemplateDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateFieldTemplateDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.delete(id);
  }
}
