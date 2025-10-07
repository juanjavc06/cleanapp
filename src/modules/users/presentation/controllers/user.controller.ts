import { Controller, Post, HttpCode, HttpStatus, Body, Get, Param, Put, Delete, Query, UploadedFile, UseInterceptors, Res, ConflictException, BadRequestException } from "@nestjs/common";
import { ParseObjectIdPipe } from "@nestjs/mongoose";
import { FileInterceptor } from "@nestjs/platform-express";
import { Response } from 'express';
import { lookup as lookupMimeType } from 'mime-types';

import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { UserFiltersDto } from "../../application/dto/user-filters.dto";

import { User } from "../../domain/entities/user.entity";
import { UserService } from "../../application/services/user.service";
import { UserExportService } from "../../application/services/user-export.service";
import { CreateUserDto } from "../../application/dto/create-user.dto";
import { UpdateUserDto } from "../../application/dto/update-user.dto";
import { createUserDtoUserProps } from "../../application/mappers/createUserDtoToUserProps.map";

import { validate } from 'class-validator'
import { plainToInstance } from 'class-transformer'

@Controller('users')
export class UserController {

    constructor(
        private readonly userService: UserService,
        private readonly userExportService: UserExportService,
    ) { }

    @Post('')
    getUsers(
        @Body() query: PaginationQueryDto<UserFiltersDto>,
    ): Promise<PaginatedResult<User>> {
        return this.userService.getUsers(query);
    }

    @Post('/create')
    @HttpCode(HttpStatus.CREATED)
    @UseInterceptors(FileInterceptor('avatar')) // 👈 importante
    async createUser(
        @UploadedFile() avatar: Express.Multer.File,
        @Body() createdUser: CreateUserDto,
    ) {
        return this.userService.createUser(createUserDtoUserProps(createdUser), avatar);
    }

    @Get(':id')
    findOne(@Param('id', ParseObjectIdPipe) id: string) {
        return this.userService.findUserById(id);
    }

    @Put(':id')
    @UseInterceptors(FileInterceptor('avatar')) // 👈 importante
    update(
        @Param('id', ParseObjectIdPipe) id: string, 
        @UploadedFile() avatar: Express.Multer.File,
        @Body() dto: UpdateUserDto,
    ) {
        return this.userService.updateUser(id, dto, avatar);
    }

    @Delete(':id')
    remove(@Param('id', ParseObjectIdPipe) id: string) {
        return this.userService.deleteUser(id);
    }

    @Get(":id/avatar")
    async getAvatar(
        @Param("id", ParseObjectIdPipe) id: string,
        @Res() res: Response,
    ) {
        const { buffer, extension } = await this.userService.getAvatar(id);

        const mimeType = lookupMimeType(extension) || 'application/octet-stream';
        res.setHeader('Content-Type', mimeType);
        return res.send(buffer);
    }

    @Put(':id/avatar')
    @UseInterceptors(FileInterceptor('avatar'))
    setAvatar(@Param('id', ParseObjectIdPipe) id: string, @UploadedFile() file: Express.Multer.File) {
        if (!file) throw new ConflictException('Es necesario indicar el avatar');
        return this.userService.setAvatar(id, file);
    }

    @Delete(':id/avatar')
    removeAvatar(@Param('id', ParseObjectIdPipe) id: string) {
        return this.userService.deleteAvatar(id);
    }

    @Get('export/csv')
    async exportCsv(
        @Query() query: PaginationQueryDto<UserFiltersDto>,
        @Res() res: Response,
    ) {
        const buffer = await this.userExportService.exportCSV(query);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="users.csv"');
        return res.send(buffer);
    }

/*     @Get('export/pdf')
    async exportPdf(
        @Query() query: PaginationQueryDto<UserFiltersDto>,
        @Res() res: Response,
    ) {
        const buffer = await this.userExportService.exportPDF(query);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="users.pdf"');
        return res.send(buffer);
    } */
}