import { Controller, Post, HttpCode, HttpStatus, Body } from "@nestjs/common";
import { UserService } from "../../application/services/user.service";
import { CreateUserDto } from "../../application/dto/create-user.dto";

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
}