import { IsBoolean, IsEmail, IsString, IsOptional } from 'class-validator';

export class LoginDto {
    @IsEmail()
    email: string;

    @IsString()
    password: string;

    @IsOptional()
    @IsBoolean()
    keepSession?: boolean;
}
