import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { ViewService } from '../../application/services/view.service';
import { CreateViewDto } from '../../application/dto/create-view.dto';
import { UpdateViewDto } from '../../application/dto/update-view.dto';
import { View } from '../../domain/entities/view.entity';

@Controller('views')
export class ViewController {
  constructor(private readonly service: ViewService) {}

  @Get()
  findAll(): Promise<View[]> {
    return this.service.findAll();
  }

  @Get('default/:project_id')
  getDefault(@Param('project_id', ParseObjectIdPipe) project_id: string): Promise<View | null> {
    return this.service.getDefaultByProject(project_id);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<View | null> {
    return this.service.findById(id);
  }

  @Post('create')
  create(@Body() dto: CreateViewDto): Promise<View> {
    return this.service.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateViewDto,
  ): Promise<View | null> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<View | null> {
    return this.service.delete(id);
  }
}

