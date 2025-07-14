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
import { CreateUserDto } from "../../application/dto/create-user.dto";
import { UpdateUserDto } from "../../application/dto/update-user.dto";
// import { plainToInstance } from "class-transformer";
// import { validate } from "class-validator";
import { validate } from 'class-validator'
import { plainToInstance } from 'class-transformer'

@Controller('users')
export class UserController {

    constructor(private readonly userService: UserService) { }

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
        return this.userService.createUser(createdUser, avatar);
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
        // console.log("D", avatar)
        // console.log("D", dto)
        // throw new ConflictException("DD")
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
}