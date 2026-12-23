import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Servicio } from '../servicios/entities/servicio.entity';
import { CreateCcoDto } from './dto/create-cco.dto';
import { QueryClientesDto } from './dto/query-clientes.dto';
import { CcoSortField, QueryCcoDto } from './dto/query-cco.dto';
import { UpdateCcoDetailsDto } from './dto/update-cco-details.dto';
import { UpdateCcoDto } from './dto/update-cco.dto';
import { CentroCosto } from './entities/centro-costo.entity';
import { applyCcoFilters } from './utils/cco-filter.util';

export interface ICcoListItem {
  cco_id: number;
  codigo: string;
  des: string;
  completo: string | null;
  servicio_id: number | null;
  servicio_nombre: string | null;
  cliente: string | null;
  localidad: string | null;
  provincia: string | null;
  empresa_id: number | null;
  empresa_nombre: string | null;
  habilitado: boolean;
}

export interface IPaginatedCcoResponse {
  items: ICcoListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const SORT_COLUMN_MAP: Record<CcoSortField, string> = {
  cco_id: 'cco.cco_id',
  codigo: 'cco.codigo',
  des: 'cco.des',
  completo: 'cco.completo',
  servicio: 'servicio.nombre',
  cliente: 'cco.cliente',
  localidad: 'cco.localidad',
  provincia: 'cco.provincia',
  empresa: 'empresa.nombre',
  habilitado: 'cco.habilitado',
};

@Injectable()
export class CcoService {
  constructor(
    @InjectRepository(CentroCosto)
    private readonly ccoRepo: Repository<CentroCosto>,
    @InjectRepository(Servicio)
    private readonly servicioRepo: Repository<Servicio>,
  ) {}

  /** Construye la consulta filtrada y ordenada reutilizable para listado y exportación CSV. */
  private buildFilteredQuery(query: QueryCcoDto) {
    const sortBy = query.sortBy ?? 'codigo';
    const sortOrder = query.sortOrder ?? 'ASC';

    const qb = this.ccoRepo
      .createQueryBuilder('cco')
      .leftJoinAndSelect('cco.empresa', 'empresa')
      .leftJoinAndSelect('cco.servicio', 'servicio');

    applyCcoFilters(qb, query);

    const sortColumn = SORT_COLUMN_MAP[sortBy] ?? SORT_COLUMN_MAP.codigo;
    qb.orderBy(sortColumn, sortOrder).addOrderBy('cco.cco_id', 'ASC');

    return qb;
  }

  /** Consulta los centros de costo aplicando filtros combinables, ordenamiento y paginación. */
  async findAll(query: QueryCcoDto): Promise<IPaginatedCcoResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 25;

    const qb = this.buildFilteredQuery(query)
      .skip((page - 1) * limit)
      .take(limit);

    const [rows, total] = await qb.getManyAndCount();
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: rows.map((row) => this.mapEntityToItem(row)),
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Genera un archivo CSV (UTF-8 con BOM y separador ';') con todos los centros de costo
   * que coinciden con los filtros y ordenamiento activos, sin paginación.
   */
  async exportCsv(query: QueryCcoDto): Promise<string> {
    const rows = await this.buildFilteredQuery(query).getMany();
    const items = rows.map((row) => this.mapEntityToItem(row));

    const headers = [
      'ID',
      'Codigo',
      'CCO Bejerman',
      'Nombre completo',
      'Servicio',
      'Cliente',
      'Localidad',
      'Provincia',
      'Empresa',
      'Habilitado',
    ];

    const lines = items.map((item) =>
      [
        item.cco_id,
        item.codigo,
        item.des,
        item.completo ?? '',
        item.servicio_nombre ?? '',
        item.cliente ?? '',
        item.localidad ?? '',
        item.provincia ?? '',
        item.empresa_nombre ?? '',
        item.habilitado ? 'Si' : 'No',
      ]
        .map((cell) => this.escapeCsvCell(cell))
        .join(';'),
    );

    return '\uFEFF' + [headers.join(';'), ...lines].join('\r\n');
  }

  /** Escapa una celda para formato CSV separado por punto y coma. */
  private escapeCsvCell(value: string | number): string {
    const text = String(value);
    if (/[;"\r\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  }

  /** Devuelve un único centro de costo por su ID interno. */
  async findOne(ccoId: number): Promise<ICcoListItem> {
    const row = await this.ccoRepo.findOne({
      where: { cco_id: ccoId },
      relations: { empresa: true, servicio: true },
    });

    if (!row) {
      throw new NotFoundException(
        `No se encontro el centro de costo con ID ${ccoId}`,
      );
    }

    return this.mapEntityToItem(row);
  }

  /** Devuelve los nombres de clientes distintos filtrados por búsqueda, servicio, empresa y estado para el autocompletado. */
  async findDistinctClientes(query: QueryClientesDto = {}): Promise<string[]> {
    const qb = this.ccoRepo
      .createQueryBuilder('cco')
      .leftJoin('cco.empresa', 'empresa')
      .leftJoin('cco.servicio', 'servicio')
      .select('DISTINCT TRIM(CAST(cco.cliente AS TEXT))', 'cliente')
      .where('cco.cliente IS NOT NULL')
      .andWhere("TRIM(CAST(cco.cliente AS TEXT)) <> ''");

    applyCcoFilters(qb, query, { includeCliente: false });

    const rows = await qb
      .orderBy('cliente', 'ASC')
      .getRawMany<{ cliente: string }>();

    return rows.map((row) => row.cliente);
  }

  /**
   * Actualiza unicamente los campos editables permitidos:
   * completo, servicio_id, localidad y provincia, siempre que el CCO se encuentre habilitado.
   */
  async updateDetails(
    ccoId: number,
    dto: UpdateCcoDetailsDto,
  ): Promise<ICcoListItem> {
    const existing = await this.ccoRepo.findOne({ where: { cco_id: ccoId } });
    if (!existing) {
      throw new NotFoundException(
        `No se encontro el centro de costo con ID ${ccoId}`,
      );
    }

    if (existing.habilitado === false) {
      throw new ForbiddenException(
        `El centro de costo ${ccoId} esta deshabilitado y no se puede modificar`,
      );
    }

    if (dto.servicio_id !== undefined) {
      if (dto.servicio_id !== null) {
        const servicioExists = await this.servicioRepo.findOne({
          where: { servicio_id: dto.servicio_id },
        });
        if (!servicioExists) {
          throw new NotFoundException(
            `No se encontro el servicio con ID ${dto.servicio_id}`,
          );
        }
      }
      existing.servicio_id = dto.servicio_id;
    }

    if (dto.completo !== undefined) {
      existing.completo = dto.completo;
    }
    if (dto.localidad !== undefined) {
      existing.localidad = dto.localidad;
    }
    if (dto.provincia !== undefined) {
      existing.provincia = dto.provincia;
    }

    await this.ccoRepo.save(existing);
    return this.findOne(ccoId);
  }

  /**
   * Crea un nuevo Centro de Costo.
   * Listo para habilitarse en el controlador cuando se incorpore alta de CCO.
   */
  async create(dto: CreateCcoDto): Promise<ICcoListItem> {
    const entity = this.ccoRepo.create({
      codigo: dto.codigo.trim(),
      des: dto.des.trim(),
      cliente: dto.cliente?.trim() || '',
      empresa_id: dto.empresa_id ?? 1,
      habilitado: true,
    });
    const saved = await this.ccoRepo.save(entity);
    return this.findOne(saved.cco_id);
  }

  /**
   * Actualiza un Centro de Costo existente (expansion futura),
   * impidiendo modificaciones si está deshabilitado.
   */
  async update(ccoId: number, dto: UpdateCcoDto): Promise<ICcoListItem> {
    const existing = await this.ccoRepo.findOne({ where: { cco_id: ccoId } });
    if (!existing) {
      throw new NotFoundException(
        `No se encontro el centro de costo con ID ${ccoId}`,
      );
    }

    if (existing.habilitado === false) {
      throw new ForbiddenException(
        `El centro de costo ${ccoId} esta deshabilitado y no se puede modificar`,
      );
    }

    if (dto.codigo !== undefined) {
      existing.codigo = dto.codigo.trim();
    }
    if (dto.des !== undefined) {
      existing.des = dto.des.trim();
    }
    if (dto.cliente !== undefined) {
      existing.cliente = dto.cliente?.trim() || '';
    }
    if (dto.empresa_id !== undefined && dto.empresa_id !== null) {
      existing.empresa_id = dto.empresa_id;
    }

    await this.ccoRepo.save(existing);
    return this.findOne(ccoId);
  }

  /** Transforma una entidad CentroCosto de TypeORM al formato de respuesta de la API. */
  private mapEntityToItem(row: CentroCosto): ICcoListItem {
    return {
      cco_id: row.cco_id,
      codigo: String(row.codigo),
      des: row.des,
      completo: row.completo ?? null,
      servicio_id: row.servicio_id ?? null,
      servicio_nombre: row.servicio?.nombre ?? null,
      cliente: row.cliente ?? null,
      localidad: row.localidad ?? null,
      provincia: row.provincia ?? null,
      empresa_id: row.empresa_id ?? null,
      empresa_nombre: row.empresa?.nombre ?? null,
      habilitado: row.habilitado ?? true,
    };
  }
}
