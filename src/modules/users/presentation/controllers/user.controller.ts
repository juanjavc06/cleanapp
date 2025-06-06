import { Controller, Post, HttpCode, HttpStatus, Body, Get, Param, Put, Delete, Query, UploadedFile, UseInterceptors } from "@nestjs/common";
import { ParseObjectIdPipe } from "@nestjs/mongoose";
import { UserService } from "../../application/services/user.service";
import { CreateUserDto } from "../../application/dto/create-user.dto";
import { UpdateUserDto } from "../../application/dto/update-user.dto";
import { PaginationQueryDto } from "src/shared/application/dtos/pagination-query.dto";
import { PaginatedResult } from "src/shared/application/dtos/paginationMeta.dto";
import { User } from "../../domain/entities/user.entity";
import { FileInterceptor } from "@nestjs/platform-express";

@Controller('users')
export class UserController {
    constructor(
        private readonly userService: UserService,
    ) {}

    @Post('')
    @HttpCode(HttpStatus.CREATED)
    createUser(@Body() userProps: CreateUserDto) {
        return this.userService.createUser(userProps);
    }

    @Get('')
    getUsers(@Query() query: PaginationQueryDto): Promise<PaginatedResult<User>> {
        return this.userService.getUsers(query);
    }

    @Get(':id')
    findOne(@Param('id', ParseObjectIdPipe) id: string) {
        return this.userService.findUserById(id);
    }

    @Put(':id')
    update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateUserDto) {
        return this.userService.updateUser(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseObjectIdPipe) id: string) {
        return this.userService.deleteUser(id);
    }



    @Post(':id/avatar')
    @UseInterceptors(FileInterceptor('avatar'))
    addAvatar(@Param('id', ParseObjectIdPipe) id: string, @UploadedFile() file: Express.Multer.File) {
        return this.userService.addAvatar(id, file);
    }

    @Put(':id/avatar')
    @UseInterceptors(FileInterceptor('avatar'))
    updateAvatar(@Param('id', ParseObjectIdPipe) id: string, @UploadedFile() file: Express.Multer.File) {
        return this.userService.updateAvatar(id, file);
    }

    @Delete(':id/avatar')
    removeAvatar(@Param('id', ParseObjectIdPipe) id: string) {
        return this.userService.deleteAvatar(id);
    }
}