import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService, IAuthUser, ILoginResponse } from './auth.service';
import { LoginDto } from './dto/login.dto';
import {
  EditAuthGuard,
  IAuthenticatedRequest,
} from './guards/edit-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Autentica un usuario activo de `glpi_sexp_users` para habilitar la edición de CCO. */
  @Post('login')
  login(@Body() dto: LoginDto): Promise<ILoginResponse> {
    return this.authService.login(dto);
  }

  /** Devuelve los datos del usuario autenticado si su sesión temporal sigue vigente. */
  @Get('me')
  @UseGuards(EditAuthGuard)
  me(@Req() req: IAuthenticatedRequest): IAuthUser {
    return req.authUser!;
  }
}
