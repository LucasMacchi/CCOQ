import { Controller, Get, Query } from '@nestjs/common';
import { QueryEmpresasDto } from './dto/query-empresas.dto';
import { EmpresasService } from './empresas.service';
import { Empresa } from './entities/empresa.entity';

@Controller('empresas')
export class EmpresasController {
  constructor(private readonly empresasService: EmpresasService) {}

  /** Obtiene el listado de empresas que poseen centros de costo coincidentes con los filtros. */
  @Get()
  findAll(@Query() query: QueryEmpresasDto): Promise<Empresa[]> {
    return this.empresasService.findAll(query);
  }
}
