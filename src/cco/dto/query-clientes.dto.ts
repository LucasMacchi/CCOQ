import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { parseOptionalBoolean } from '../utils/cco-filter.util';

/**
 * DTO de consulta para obtener clientes distintos filtrados por búsqueda general, empresa y estado.
 */
export class QueryClientesDto {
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
  @Type(() => Number)
  @IsInt()
  @Min(1)
  empresa_id?: number;

  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  mostrarDeshabilitados?: boolean;
}
