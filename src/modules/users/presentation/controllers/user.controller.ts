import { Controller, Post, HttpCode, HttpStatus, Body, Get, Param, Put, Delete } from "@nestjs/common";
import { ParseObjectIdPipe } from "@nestjs/mongoose";
import { UserService } from "../../application/services/user.service";
import { CreateUserDto } from "../../application/dto/create-user.dto";
import { UpdateUserDto } from "../../application/dto/update-user.dto";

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
    findAll() {
        return this.userService.findAllUsers();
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
}