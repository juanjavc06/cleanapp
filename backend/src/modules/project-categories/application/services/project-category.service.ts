import { Injectable, NotFoundException } from '@nestjs/common'
import { ProjectCategoryRepository } from '../../domain/repositories/category.repository'
import { CreateProjectCategoryDto } from '../dto/create-project-category.dto'
import { UpdateProjectCategoryDto } from '../dto/update-project-category.dto'

@Injectable()
export class ProjectCategoryService {
  constructor(private readonly repo: ProjectCategoryRepository) {}

  create(dto: CreateProjectCategoryDto) {
    return this.repo.create(dto)
  }

  findAll() {
    return this.repo.findAll()
  }

  async findOne(id: string) {
    const found = await this.repo.findById(id)
    if (!found) throw new NotFoundException('Category not found')
    return found
  }

  async update(id: string, dto: UpdateProjectCategoryDto) {
    const updated = await this.repo.update(id, dto)
    if (!updated) throw new NotFoundException('Category not found')
    return updated
  }

  async remove(id: string) {
    await this.repo.delete(id)
    return { ok: true }
  }
}
