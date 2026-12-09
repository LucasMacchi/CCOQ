import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CentroCosto } from '../cco/entities/centro-costo.entity';
import { applyCcoFilters } from '../cco/utils/cco-filter.util';
import { QueryEmpresasDto } from './dto/query-empresas.dto';
import { Empresa } from './entities/empresa.entity';

@Injectable()
export class EmpresasService {
  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,
  ) {}

  /**
   * Devuelve únicamente las empresas que tienen al menos un centro de costo
   * coincidente con los filtros activos (búsqueda general, cliente o estado), ordenadas alfabéticamente.
   */
  async findAll(query: QueryEmpresasDto = {}): Promise<Empresa[]> {
    const qb = this.empresaRepo.createQueryBuilder('empresa');

    qb.where((rootQb) => {
      const subQuery = rootQb
        .subQuery()
        .select('1')
        .from(CentroCosto, 'cco')
        .leftJoin('cco.servicio', 'servicio')
        .where('cco.empresa_id = empresa.empresa_id');

      applyCcoFilters(subQuery, query, { includeEmpresa: false });
      rootQb.setParameters(subQuery.getParameters());

      return `EXISTS ${subQuery.getQuery()}`;
    })
      .orderBy('empresa.nombre', 'ASC')
      .addOrderBy('empresa.empresa_id', 'ASC');

    return qb.getMany();
  }
}
