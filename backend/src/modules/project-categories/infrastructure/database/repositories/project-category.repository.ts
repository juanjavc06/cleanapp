import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { ProjectCategoryRepository, ProjectCategory } from '../../../domain/repositories/category.repository'

function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

export class MongoProjectCategoryRepository implements ProjectCategoryRepository {
  constructor(
    @InjectModel('ProjectCategory') private readonly model: Model<any>,
  ) {}

  async create(data: Partial<ProjectCategory>): Promise<ProjectCategory> {
    const slug = data.slug || (data.name ? slugify(data.name) : undefined)
    const doc = await this.model.create({ ...data, slug })
    return doc.toObject()
  }

  async findAll(filter: any = {}): Promise<ProjectCategory[]> {
    const docs = await this.model.find(filter).sort({ name: 1 })
    return docs.map(d => d.toObject())
  }

  async findById(id: string): Promise<ProjectCategory | null> {
    const doc = await this.model.findById(id)
    return doc ? doc.toObject() : null
  }

  async update(id: string, data: Partial<ProjectCategory>): Promise<ProjectCategory | null> {
    if (data.name && !data.slug) data.slug = slugify(data.name)
    const doc = await this.model.findByIdAndUpdate(id, data, { new: true })
    return doc ? doc.toObject() : null
  }

  async delete(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id)
  }
}
