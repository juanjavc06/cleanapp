import { Controller, Post, Put, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { ProjectService } from '../../application/services/project.service';
import { CreateProjectDto } from '../../application/dto/create-project.dto';
import { UpdateProjectDto } from '../../application/dto/update-project.dto';

@Controller('projects')
export class ProjectController {
    constructor(private readonly projectService: ProjectService) {}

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
}