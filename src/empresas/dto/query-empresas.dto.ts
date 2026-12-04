import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { parseOptionalBoolean } from '../../cco/utils/cco-filter.util';

/**
 * DTO de consulta para filtrar empresas según búsqueda general, cliente y estado de sus centros de costo.
 */
export class QueryEmpresasDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  cliente?: string;

  @IsOptional()
  @Transform(({ value }) => parseOptionalBoolean(value))
  @IsBoolean()
  mostrarDeshabilitados?: boolean;
}
