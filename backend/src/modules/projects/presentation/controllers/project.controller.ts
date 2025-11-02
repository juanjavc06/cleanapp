import { Controller, Post, Put, Delete, Get, Body, Param, HttpCode, HttpStatus, Query, Res } from '@nestjs/common';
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
    async createUser(
        @Body() createdProject: CreateProjectDto,
    ) {
        return this.projectService.createProject(createdProject);
    }

    @Put(':id')
    update(
        @Param('id', ParseObjectIdPipe) id: string,
        @Body() dto: UpdateProjectDto,
    ) {
        return this.projectService.updateProject(id, dto);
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