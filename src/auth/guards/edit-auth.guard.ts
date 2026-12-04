import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthService, IAuthUser } from '../auth.service';

/** Solicitud HTTP enriquecida con el usuario autenticado tras validar el token. */
export interface IAuthenticatedRequest extends Request {
  authUser?: IAuthUser;
}

/**
 * Guard que protege rutas de modificación exigiendo un token Bearer válido y vigente.
 */
@Injectable()
export class EditAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  /** Valida el encabezado Authorization Bearer y adjunta el usuario autenticado al request. */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<IAuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Debes autenticarte para modificar un centro de costo',
      );
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedException(
        'Debes autenticarte para modificar un centro de costo',
      );
    }

    request.authUser = await this.authService.verifyToken(token);
    return true;
  }
}
