import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { Usuario } from './entities/usuario.entity';

describe('AuthService', () => {
  let service: AuthService;

  const mockQb = {
    where: jest.fn().mockReturnThis(),
    getOne: jest.fn(),
  };

  const mockRepo = {
    createQueryBuilder: jest.fn(() => mockQb),
    findOne: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'AUTH_SECRET') return 'test-secret-for-unit-tests';
      if (key === 'AUTH_TOKEN_TTL_MINUTES') return '30';
      return undefined;
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(Usuario),
          useValue: mockRepo,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('authenticates an active user and verifies the signed token', async () => {
    const activeUser = {
      user_id: 1,
      first_name: 'Usuario',
      last_name: 'Prueba',
      email: 'usuario@empresa.test',
      activated: true,
      admin: false,
      moderador: false,
      cco: true,
      password: 'clave-valida-test',
      date_activated: null,
    };

    mockQb.getOne.mockResolvedValueOnce(activeUser);
    mockRepo.findOne.mockResolvedValueOnce(activeUser);

    const session = await service.login({
      email: 'usuario@empresa.test',
      password: 'clave-valida-test',
    });

    expect(session.token).toBeTruthy();
    expect(session.user).toEqual({
      user_id: 1,
      first_name: 'Usuario',
      last_name: 'Prueba',
      email: 'usuario@empresa.test',
    });

    const verifiedUser = await service.verifyToken(session.token);
    expect(verifiedUser).toEqual(session.user);
  });

  it('rejects login with invalid credentials', async () => {
    mockQb.getOne.mockResolvedValueOnce({
      user_id: 1,
      email: 'usuario@empresa.test',
      activated: true,
      password: 'otra-password',
    });

    await expect(
      service.login({
        email: 'usuario@empresa.test',
        password: 'clave-incorrecta',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects login when the user is inactive (activated = false)', async () => {
    mockQb.getOne.mockResolvedValueOnce({
      user_id: 3,
      email: 'inactivo@empresa.test',
      activated: false,
      cco: true,
      password: 'clave-valida-test',
    });

    await expect(
      service.login({
        email: 'inactivo@empresa.test',
        password: 'clave-valida-test',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects login when the user does not have cco permission (cco = false)', async () => {
    mockQb.getOne.mockResolvedValueOnce({
      user_id: 4,
      email: 'sinpermiso@empresa.test',
      activated: true,
      cco: false,
      password: 'clave-valida-test',
    });

    await expect(
      service.login({
        email: 'sinpermiso@empresa.test',
        password: 'clave-valida-test',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects verifyToken if cco permission was revoked', async () => {
    const userWithPermission = {
      user_id: 5,
      first_name: 'Usuario',
      last_name: 'Cco',
      email: 'permiso@empresa.test',
      activated: true,
      cco: true,
      password: 'clave-valida-test',
    };
    mockQb.getOne.mockResolvedValueOnce(userWithPermission);

    const session = await service.login({
      email: 'permiso@empresa.test',
      password: 'clave-valida-test',
    });

    mockRepo.findOne.mockResolvedValueOnce({
      ...userWithPermission,
      cco: false,
    });

    await expect(service.verifyToken(session.token)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects tampered tokens in verifyToken', async () => {
    await expect(service.verifyToken('invalid.token')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
