import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { MaterialViewService } from '../../application/services/material-view.service';
import { CreateMaterialViewDto } from '../../application/dto/create-material-view.dto';
import { MaterialView } from '../../domain/entities/material-view.entity';

@Controller('material-views')
export class MaterialViewController {
  constructor(private readonly service: MaterialViewService) {}

  @Get()
  findAll(): Promise<MaterialView[]> {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<MaterialView | null> {
    return this.service.findById(id);
  }

  @Post('create')
  create(@Body() dto: CreateMaterialViewDto): Promise<MaterialView> {
    return this.service.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: Partial<CreateMaterialViewDto>,
  ): Promise<MaterialView | null> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<MaterialView | null> {
    return this.service.delete(id);
  }
}
