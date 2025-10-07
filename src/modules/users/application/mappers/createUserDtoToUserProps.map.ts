

import { CreateUserDto } from "../dto/create-user.dto";
import { UpdateUserDto } from "../dto/update-user.dto";
import { UserProps } from "../../domain/interfaces/user-props.interface";

export function createUserDtoUserProps(createUserDto: CreateUserDto) : UserProps {

    return {
        name: createUserDto.name,
        familyName: createUserDto.familyName,
        email: createUserDto.email,
        password: createUserDto.password,
        color: createUserDto.color,
        active: createUserDto.active,
        rol_id: createUserDto.rol_id,
    };
}