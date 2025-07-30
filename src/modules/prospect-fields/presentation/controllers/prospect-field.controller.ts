import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ProspectFieldService } from '../../application/services/prospect-field.service';
import { CreateProspectFieldDto } from '../../application/dto/create-prospect-field.dto';
import { UpdateProspectFieldDto } from '../../application/dto/update-prospect-field.dto';
import { ParseObjectIdPipe } from '@nestjs/mongoose';

@Controller('prospect-fields')
export class ProspectFieldController {
  constructor(private readonly service: ProspectFieldService) {}

  @Get('')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.findById(id);
  }

  @Post('')
  create(@Body() dto: CreateProspectFieldDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateProspectFieldDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.delete(id);
  }
}
