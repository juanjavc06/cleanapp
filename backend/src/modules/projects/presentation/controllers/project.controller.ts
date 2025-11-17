import { Controller, Post, Put, Delete, Get, Body, Param, HttpCode, HttpStatus, Query, Res, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Response } from 'express';
import { ProjectService } from '../../application/services/project.service';
import { ProjectExportService } from "../../application/services/project-export.service";
import { CreateProjectDto } from '../../application/dto/create-project.dto';
import { UpdateProjectDto } from '../../application/dto/update-project.dto';
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { ProjectFilterDto } from "../../application/dto/project-filters.dto";
import { Project } from "../../domain/entities/project.entity";
import { FileFieldsInterceptor } from '@nestjs/platform-express';

@Controller('projects')
export class ProjectController {
    constructor(private readonly projectService: ProjectService,
        private readonly projectExportService: ProjectExportService) {}

    @Get()
    findAll(){
        return this.projectService.findProjects();
    }

    @Get(":id")
    findOne(
        @Param("id", ParseObjectIdPipe) id: string) {
            return this.projectService.findProjectById(id);
    }

    @Post("")
    getProjects(
        @Body() query: PaginationQueryDto<ProjectFilterDto>,): Promise<PaginatedResult<Project>>{
            return this.projectService.getProjects(query);
    }
    
    @Post('/create')
    @HttpCode(HttpStatus.CREATED)
    @UseInterceptors(FileFieldsInterceptor([
      { name: 'imagen', maxCount: 1 },
      { name: 'logo', maxCount: 1 },
      { name: 'banner', maxCount: 1 },
    ]))
    async createProject(
        @UploadedFiles() files: { imagen?: Express.Multer.File[]; logo?: Express.Multer.File[]; banner?: Express.Multer.File[] },
        @Body() createdProject: CreateProjectDto,
    ) {
        const image = files?.imagen?.[0] || files?.logo?.[0];
        const banner = files?.banner?.[0];
        const normalized: CreateProjectDto = {
          name: (createdProject as any).name ?? (createdProject as any).nombre,
          description: (createdProject as any).description ?? (createdProject as any).descripcion,
          content: (createdProject as any).content ?? (createdProject as any).contenido,
          active: (createdProject as any).active,
          categoryId: (createdProject as any).categoryId,
          applyTemplate: (createdProject as any).applyTemplate,
        } as any;
        return this.projectService.createProject(normalized as any, image, banner);
    }

    @Put(':id')
    @UseInterceptors(FileFieldsInterceptor([
      { name: 'imagen', maxCount: 1 },
      { name: 'logo', maxCount: 1 },
      { name: 'banner', maxCount: 1 },
    ]))
    update(
        @Param('id', ParseObjectIdPipe) id: string,
        @UploadedFiles() files: { imagen?: Express.Multer.File[]; logo?: Express.Multer.File[]; banner?: Express.Multer.File[] },
        @Body() dto: UpdateProjectDto,
    ) {
        const image = files?.imagen?.[0] || files?.logo?.[0];
        const banner = files?.banner?.[0];
        const normalized: UpdateProjectDto = {
          name: (dto as any).name ?? (dto as any).nombre,
          description: (dto as any).description ?? (dto as any).descripcion,
          content: (dto as any).content ?? (dto as any).contenido,
          active: (dto as any).active,
          categoryId: (dto as any).categoryId,
        } as any;
        return this.projectService.updateProject(id, normalized, image, banner);
    }

    @Delete(':id')
    remove(@Param('id', ParseObjectIdPipe) id: string) {
        return this.projectService.deleteProject(id);
    }
    
      @Get("export/pdf")
      async exportPdf(
        @Query() query: PaginationQueryDto<ProjectFilterDto>,
        @Res() res: Response) {
            const buffer = await this.projectExportService.exportPDF();
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader("Content-Disposition", 'attachment; filename="projects.pdf"');
            return res.send(buffer);
  }
}