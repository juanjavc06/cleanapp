import { IsEmail, IsString } from 'class-validator';

export class UpdatePasswordTokenDto {
    @IsEmail()
    email: string;

    @IsString()
    password: string;

    @IsString()
    token: string;
}
