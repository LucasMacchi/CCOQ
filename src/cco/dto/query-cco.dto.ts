import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { parseOptionalBoolean } from '../utils/cco-filter.util';

export const CCO_SORT_FIELDS = [
  'cco_id',
  'codigo',
  'des',
  'completo',
  'servicio',
  'cliente',
  'localidad',
  'provincia',
  'empresa',
  'habilitado',
] as const;

export type CcoSortField = (typeof CCO_SORT_FIELDS)[number];

/**
 * DTO de consulta paginada, ordenada y filtrada de centros de costo.
 */
export class QueryCcoDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  codigo?: string;

  @IsOptional()
  @IsString()
  des?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  servicio_id?: number;

  @IsOptional()
  @IsString()
  cliente?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  empresa_id?: number;

  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  mostrarDeshabilitados?: boolean;

  @IsOptional()
  @IsIn(CCO_SORT_FIELDS)
  sortBy?: CcoSortField = 'codigo';

  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'ASC';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number = 25;
}
