import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common'
import { ProjectCategoryService } from '../../application/services/project-category.service'
import { CreateProjectCategoryDto } from '../../application/dto/create-project-category.dto'
import { UpdateProjectCategoryDto } from '../../application/dto/update-project-category.dto'

@Controller('project-categories')
export class ProjectCategoryController {
  constructor(private readonly service: ProjectCategoryService) {}

  @Post()
  create(@Body() dto: CreateProjectCategoryDto) {
    return this.service.create(dto)
  }

  @Get()
  findAll() {
    return this.service.findAll()
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id)
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectCategoryDto) {
    return this.service.update(id, dto)
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id)
  }
}
