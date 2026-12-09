import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { parseOptionalBoolean } from '../../cco/utils/cco-filter.util';

/**
 * DTO de consulta para listar servicios de `glpi_sexp_ccoq_servicio`
 * con soporte para catálogo completo o filtrado cruzado por CCO.
 */
export class QueryServiciosDto {
  @IsOptional()
  @IsString()
  search?: string;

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
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  all?: boolean;
}
