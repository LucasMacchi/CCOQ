import { Controller, Get, Query } from '@nestjs/common';
import { QueryServiciosDto } from './dto/query-servicios.dto';
import { Servicio } from './entities/servicio.entity';
import { ServiciosService } from './servicios.service';

@Controller('servicios')
export class ServiciosController {
  constructor(private readonly serviciosService: ServiciosService) {}

  /** Obtiene los servicios desde `public.glpi_sexp_ccoq_servicio` (catálogo completo o filtrado). */
  @Get()
  findAll(@Query() query: QueryServiciosDto): Promise<Servicio[]> {
    return this.serviciosService.findAll(query);
  }
}
