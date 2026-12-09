import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Empresa } from '../empresas/entities/empresa.entity';
import { Servicio } from '../servicios/entities/servicio.entity';
import { CcoController } from './cco.controller';
import { CcoService } from './cco.service';
import { CentroCosto } from './entities/centro-costo.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([CentroCosto, Empresa, Servicio]),
    AuthModule,
  ],
  controllers: [CcoController],
  providers: [CcoService],
  exports: [CcoService],
})
export class CcoModule {}
