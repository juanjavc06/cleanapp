import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ProspectService } from '../../application/services/prospect.service';
import { CreateProspectDto } from '../../application/dto/create-prospect.dto';
import { UpdateProspectDto } from '../../application/dto/update-prospect.dto';
import { ParseObjectIdPipe } from '@nestjs/mongoose';

@Controller('prospects')
export class ProspectController {
  constructor(private readonly service: ProspectService) {}

  @Get('')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findById(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.findById(id);
  }

  @Post('')
  create(@Body() dto: CreateProspectDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateProspectDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id', ParseObjectIdPipe) id: string) {
    return this.service.delete(id);
  }
}
