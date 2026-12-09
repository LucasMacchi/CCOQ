import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'crypto';
import { Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import { Usuario } from './entities/usuario.entity';

/** Datos públicos del usuario autenticado para edición. */
export interface IAuthUser {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
}

/** Carga útil firmada dentro del token temporal de sesión. */
export interface IAuthTokenPayload {
  sub: number;
  first_name: string;
  last_name: string;
  email: string;
  exp: number;
}

/** Respuesta emitida al autenticar un usuario válido. */
export interface ILoginResponse {
  token: string;
  expiresAt: string;
  user: IAuthUser;
}

const DEFAULT_TOKEN_TTL_MINUTES = 30;

@Injectable()
export class AuthService {
  private readonly signingSecret: string;
  private readonly tokenTtlMs: number;

  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    private readonly configService: ConfigService,
  ) {
    const envSecret = this.configService.get<string>('AUTH_SECRET')?.trim();
    this.signingSecret = envSecret || randomBytes(32).toString('hex');

    const ttlMinutesRaw = Number(
      this.configService.get<string>('AUTH_TOKEN_TTL_MINUTES') ||
        DEFAULT_TOKEN_TTL_MINUTES,
    );
    const ttlMinutes =
      Number.isFinite(ttlMinutesRaw) && ttlMinutesRaw > 0
        ? ttlMinutesRaw
        : DEFAULT_TOKEN_TTL_MINUTES;
    this.tokenTtlMs = ttlMinutes * 60 * 1000;
  }

  /**
   * Valida correo y contraseña contra `glpi_sexp_users`, verifica que el usuario
   * esté activo (`activated = true`) y habilitado para CCO (`cco = true`), y emite un token temporal firmado.
   */
  async login(dto: LoginDto): Promise<ILoginResponse> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.usuarioRepo
      .createQueryBuilder('usuario')
      .where('LOWER(TRIM(usuario.email)) = :email', { email })
      .getOne();

    if (!user || !this.verifyPassword(dto.password, user.password)) {
      throw new UnauthorizedException(
        'Correo electronico o contraseña incorrectos',
      );
    }

    if (!user.activated) {
      throw new ForbiddenException(
        'El usuario no se encuentra activo para modificar centros de costo',
      );
    }

    if (!user.cco) {
      throw new ForbiddenException(
        'El usuario no tiene permisos para modificar centros de costo',
      );
    }

    const exp = Date.now() + this.tokenTtlMs;
    const payload: IAuthTokenPayload = {
      sub: user.user_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      exp,
    };

    return {
      token: this.signPayload(payload),
      expiresAt: new Date(exp).toISOString(),
      user: {
        user_id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
      },
    };
  }

  /**
   * Verifica la firma y vigencia de un token temporal y confirma que el usuario
   * siga existiendo y activo en la base de datos.
   */
  async verifyToken(token: string): Promise<IAuthUser> {
    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Token de autenticacion invalido');
    }

    const [encodedPayload, providedSignature] = parts;
    const expectedSignature = this.computeSignature(encodedPayload);

    const providedBuf = Buffer.from(providedSignature, 'utf8');
    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    if (
      providedBuf.length !== expectedBuf.length ||
      !timingSafeEqual(providedBuf, expectedBuf)
    ) {
      throw new UnauthorizedException('Token de autenticacion invalido');
    }

    let payload: IAuthTokenPayload;
    try {
      const json = Buffer.from(encodedPayload, 'base64url').toString('utf8');
      payload = JSON.parse(json) as IAuthTokenPayload;
    } catch {
      throw new UnauthorizedException('Token de autenticacion malformado');
    }

    if (!payload.sub || !payload.exp || payload.exp <= Date.now()) {
      throw new UnauthorizedException(
        'La sesion de edicion expiro, volve a autenticarte',
      );
    }

    const user = await this.usuarioRepo.findOne({
      where: { user_id: payload.sub },
    });

    if (!user || !user.activated || !user.cco) {
      throw new UnauthorizedException(
        'El usuario ya no cuenta con permisos activos para editar',
      );
    }

    return {
      user_id: user.user_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
    };
  }

  /**
   * Compara contraseñas en tiempo constante mediante resumen SHA-256 para evitar fugas por longitud.
   */
  private verifyPassword(plainInput: string, storedPassword: string): boolean {
    if (!storedPassword) return false;
    const inputDigest = createHash('sha256').update(plainInput).digest();
    const storedDigest = createHash('sha256').update(storedPassword).digest();
    return timingSafeEqual(inputDigest, storedDigest);
  }

  /** Serializa y firma la carga útil del token con HMAC-SHA256. */
  private signPayload(payload: IAuthTokenPayload): string {
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
      'base64url',
    );
    const signature = this.computeSignature(encoded);
    return `${encoded}.${signature}`;
  }

  /** Calcula la firma HMAC-SHA256 en formato base64url sobre el payload codificado. */
  private computeSignature(encodedPayload: string): string {
    return createHmac('sha256', this.signingSecret)
      .update(encodedPayload)
      .digest('base64url');
  }
}
