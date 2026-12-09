import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { existsSync } from 'fs';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { CcoModule } from './cco/cco.module';
import { buildDatabaseConfig } from './config/database.config';
import { EmpresasModule } from './empresas/empresas.module';
import { HealthController } from './health/health.controller';
import { ServiciosModule } from './servicios/servicios.module';

const clientDistPath = join(__dirname, '..', 'client', 'dist');
const staticImports = existsSync(clientDistPath)
  ? [
      ServeStaticModule.forRoot({
        rootPath: clientDistPath,
        exclude: ['/api/(.*)'],
      }),
    ]
  : [];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: buildDatabaseConfig,
    }),
    ...staticImports,
    AuthModule,
    CcoModule,
    EmpresasModule,
    ServiciosModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
