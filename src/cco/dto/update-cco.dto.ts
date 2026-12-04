import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO preparado para la futura modificacion de Centros de Costo (CCO).
 */
export class UpdateCcoDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  codigo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  des?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  cliente?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  empresa_id?: number | null;
}
