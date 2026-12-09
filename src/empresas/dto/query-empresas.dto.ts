import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { parseOptionalBoolean } from '../../cco/utils/cco-filter.util';

/**
 * DTO de consulta para filtrar empresas según búsqueda general, servicio, cliente y estado de sus centros de costo.
 */
export class QueryEmpresasDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  servicio_id?: number;

  @IsOptional()
  @IsString()
  cliente?: string;

  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  mostrarDeshabilitados?: boolean;
}
