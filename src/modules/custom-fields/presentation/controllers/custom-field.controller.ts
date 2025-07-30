import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { CustomFieldService } from '../../application/services/custom-field.service';
import { CreateCustomFieldDto } from '../../application/dto/create-custom-field.dto';
import { UpdateCustomFieldDto } from '../../application/dto/update-custom-field.dto';
import { ParseObjectIdPipe } from '@nestjs/mongoose';

@Controller('custom-fields')
export class CustomFieldController {
  constructor(private readonly service: CustomFieldService) {}

  @Get('')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.findById(id);
  }

  @Post('')
  create(@Body() dto: CreateCustomFieldDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateCustomFieldDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.delete(id);
  }
}
