import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { ViewTemplateService } from '../../application/services/view-template.service';
import { CreateViewTemplateDto } from '../../application/dto/create-view-template.dto';
import { UpdateViewTemplateDto } from '../../application/dto/update-view-template.dto';
import { ViewTemplate } from '../../domain/entities/view-template.entity';

@Controller('view-templates')
export class ViewTemplateController {
  constructor(private readonly service: ViewTemplateService) {}

  @Get()
  findAll(): Promise<ViewTemplate[]> {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<ViewTemplate | null> {
    return this.service.findById(id);
  }

  @Post('create')
  create(@Body() dto: CreateViewTemplateDto): Promise<ViewTemplate> {
    return this.service.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateViewTemplateDto,
  ): Promise<ViewTemplate | null> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<ViewTemplate | null> {
    return this.service.delete(id);
  }
}
