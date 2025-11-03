import { Injectable } from '@nestjs/common';
import { ViewTemplateRepository } from '../../../../views/domain/repositories/view-template.repository';

@Injectable()
export class CreateViewTemplateUseCase {
  constructor(private readonly repo: ViewTemplateRepository) {}
  execute(data: any) {
    return this.repo.create(data);
  }
}
