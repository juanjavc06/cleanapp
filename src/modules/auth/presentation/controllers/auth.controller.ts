import { Body, Controller, HttpCode, HttpStatus, Ip, Post } from '@nestjs/common';
import { AuthService } from '../../application/services/auth.service';
import { LoginDto } from '../../application/dto/login.dto';
import { RecoveryPasswordDto } from '../../application/dto/recovery-password.dto';
import { UpdatePasswordTokenDto } from '../../application/dto/update-password-token.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body() body: LoginDto, @Ip() ip: string) {
        return this.authService.login(body, ip);
    }

    @Post('logout')
    @HttpCode(HttpStatus.OK)
    logout(@Body('sessionId') sessionId: string) {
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
