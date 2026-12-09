import { Brackets, WhereExpressionBuilder } from 'typeorm';

/**
 * Parámetros de filtrado aplicables a consultas sobre centros de costo.
 */
export interface ICcoFilterParams {
  search?: string;
  codigo?: string;
  des?: string;
  servicio_id?: number;
  cliente?: string;
  empresa_id?: number;
  mostrarDeshabilitados?: boolean;
}

/**
 * Opciones para controlar qué filtros se aplican en una consulta compartida.
 */
export interface ICcoFilterOptions {
  includeServicio?: boolean;
  includeCliente?: boolean;
  includeEmpresa?: boolean;
}

/**
 * Convierte valores de query string ('true'/'false') o booleanos en un booleano opcional.
 */
export function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return Boolean(value);
}

/**
 * Aplica condiciones de filtrado de centros de costo sobre cualquier QueryBuilder
 * que exponga el alias `cco` y la relación o alias `empresa`.
 */
export function applyCcoFilters(
  qb: WhereExpressionBuilder,
  filters: ICcoFilterParams,
  options: ICcoFilterOptions = {},
): void {
  const {
    includeServicio = true,
    includeCliente = true,
    includeEmpresa = true,
  } = options;

  const search = filters.search?.trim();
  if (search) {
    const terms = search.split(/\s+/).filter(Boolean);
    terms.forEach((term, index) => {
      const paramName = `searchPattern${index}`;
      const pattern = `%${term}%`;
      qb.andWhere(
        new Brackets((sub) => {
          sub
            .where(`CAST(cco.codigo AS TEXT) ILIKE :${paramName}`, {
              [paramName]: pattern,
            })
            .orWhere(`CAST(cco.des AS TEXT) ILIKE :${paramName}`, {
              [paramName]: pattern,
            })
            .orWhere(
              `COALESCE(CAST(cco.completo AS TEXT), '') ILIKE :${paramName}`,
              { [paramName]: pattern },
            )
            .orWhere(
              `COALESCE(CAST(servicio.nombre AS TEXT), '') ILIKE :${paramName}`,
              { [paramName]: pattern },
            )
            .orWhere(
              `COALESCE(CAST(cco.cliente AS TEXT), '') ILIKE :${paramName}`,
              { [paramName]: pattern },
            )
            .orWhere(
              `COALESCE(CAST(cco.localidad AS TEXT), '') ILIKE :${paramName}`,
              { [paramName]: pattern },
            )
            .orWhere(
              `COALESCE(CAST(cco.provincia AS TEXT), '') ILIKE :${paramName}`,
              { [paramName]: pattern },
            )
            .orWhere(
              `COALESCE(CAST(empresa.nombre AS TEXT), '') ILIKE :${paramName}`,
              { [paramName]: pattern },
            );
        }),
      );
    });
  }

  const codigo = filters.codigo?.trim();
  if (codigo) {
    qb.andWhere('CAST(cco.codigo AS TEXT) ILIKE :codigo', {
      codigo: `%${codigo}%`,
    });
  }

  const des = filters.des?.trim();
  if (des) {
    qb.andWhere('CAST(cco.des AS TEXT) ILIKE :des', {
      des: `%${des}%`,
    });
  }

  if (includeServicio && filters.servicio_id !== undefined) {
    qb.andWhere('cco.servicio_id = :servicioId', {
      servicioId: filters.servicio_id,
    });
  }

  if (includeCliente) {
    const cliente = filters.cliente?.trim();
    if (cliente) {
      qb.andWhere("COALESCE(CAST(cco.cliente AS TEXT), '') ILIKE :cliente", {
        cliente: `%${cliente}%`,
      });
    }
  }

  if (includeEmpresa && filters.empresa_id !== undefined) {
    qb.andWhere('cco.empresa_id = :empresaId', {
      empresaId: filters.empresa_id,
    });
  }

  if (filters.mostrarDeshabilitados === false) {
    qb.andWhere('cco.habilitado = :habilitado', { habilitado: true });
  }
}
