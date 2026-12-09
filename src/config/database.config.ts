import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Usuario } from '../auth/entities/usuario.entity';
import { CentroCosto } from '../cco/entities/centro-costo.entity';
import { Empresa } from '../empresas/entities/empresa.entity';
import { Servicio } from '../servicios/entities/servicio.entity';

/**
 * Construye la configuración de PostgreSQL para TypeORM soportando tanto
 * DATABASE_URL de Railway como variables individuales DB_* locales.
 * Nunca habilita synchronize para evitar alterar las tablas existentes de GLPI.
 */
export function buildDatabaseConfig(
  configService: ConfigService,
): TypeOrmModuleOptions {
  const databaseUrl = configService.get<string>('DATABASE_URL')?.trim();
  const schema = configService.get<string>('DB_SCHEMA')?.trim() || 'public';
  const useSsl = configService.get<string>('DB_SSL') === 'true';
  const rejectUnauthorized =
    configService.get<string>('DB_SSL_REJECT_UNAUTHORIZED') === 'true';

  const ssl = useSsl ? { rejectUnauthorized } : false;

  const baseConfig: TypeOrmModuleOptions = {
    type: 'postgres',
    schema,
    entities: [CentroCosto, Empresa, Servicio, Usuario],
    synchronize: false,
    logging:
      configService.get<string>('NODE_ENV') === 'development'
        ? ['error', 'warn']
        : ['error'],
    ssl,
    retryAttempts: 3,
    retryDelay: 2000,
  };

  if (databaseUrl) {
    return {
      ...baseConfig,
      url: databaseUrl,
    };
  }

  return {
    ...baseConfig,
    host: configService.get<string>('DB_HOST') || 'localhost',
    port: Number(configService.get<string>('DB_PORT') || 5432),
    username: configService.get<string>('DB_USERNAME') || 'postgres',
    password: configService.get<string>('DB_PASSWORD') || '',
    database: configService.get<string>('DB_NAME') || 'glpi',
  };
}
