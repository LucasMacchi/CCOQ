import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CentroCosto } from '../cco/entities/centro-costo.entity';
import { applyCcoFilters } from '../cco/utils/cco-filter.util';
import { QueryServiciosDto } from './dto/query-servicios.dto';
import { Servicio } from './entities/servicio.entity';

@Injectable()
export class ServiciosService {
  constructor(
    @InjectRepository(Servicio)
    private readonly servicioRepo: Repository<Servicio>,
  ) {}

  /**
   * Devuelve los servicios de `public.glpi_sexp_ccoq_servicio` ordenados alfabéticamente.
   * Si `all` es true o no hay filtros de CCO activos, retorna la tabla completa;
   * en caso contrario, filtra los servicios presentes en los CCOs coincidentes.
   */
  async findAll(query: QueryServiciosDto = {}): Promise<Servicio[]> {
    const qb = this.servicioRepo
      .createQueryBuilder('servicio')
      .orderBy('servicio.nombre', 'ASC')
      .addOrderBy('servicio.servicio_id', 'ASC');

    const hasCrossFilters = Boolean(
      query.search?.trim() ||
        query.cliente?.trim() ||
        query.empresa_id !== undefined,
    );

    if (!query.all && hasCrossFilters) {
      qb.where((rootQb) => {
        const subQuery = rootQb
          .subQuery()
          .select('1')
          .from(CentroCosto, 'cco')
          .leftJoin('cco.empresa', 'empresa')
          .where('cco.servicio_id = servicio.servicio_id');

        applyCcoFilters(subQuery, query, { includeServicio: false });
        rootQb.setParameters(subQuery.getParameters());

        return `EXISTS ${subQuery.getQuery()}`;
      });
    }

    return qb.getMany();
  }
}
