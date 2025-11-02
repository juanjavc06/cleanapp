import { Body, Controller, HttpCode, HttpStatus, Ip, Post, Res } from '@nestjs/common';
import { Response } from 'express';
import { parseDuration } from '../../../../shared/utils/parse-duration';
import { AuthService } from '../../application/services/auth.service';
import { LoginDto } from '../../application/dto/login.dto';
import { RecoveryPasswordDto } from '../../application/dto/recovery-password.dto';
import { UpdatePasswordTokenDto } from '../../application/dto/update-password-token.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() body: LoginDto, @Ip() ip: string, @Res({ passthrough: true }) res: Response) {
        const result = await this.authService.login(body, ip);
        if (result.refreshToken) {
            const refreshExpiresIn = process.env.SECRET_REFRESH_TIME_VALID ?? '90d';
            res.cookie('refreshToken', result.refreshToken, {
                httpOnly: true,
                maxAge: parseDuration(refreshExpiresIn),
            });
        }
        return { token: result.token, user: result.user };
    }

    @Post('logout')
    @HttpCode(HttpStatus.OK)
    logout(@Body('sessionId') sessionId: string, @Res({ passthrough: true }) res: Response) {
        res.clearCookie('refreshToken');
        return this.authService.logout(sessionId);
    }

    @Post('recovery')
    recovery(@Body() body: RecoveryPasswordDto) {
        return this.authService.recovery(body);
    }

    @Post('reset')
    reset(@Body() body: UpdatePasswordTokenDto) {
        return this.authService.updatePassword(body);
    }
}
