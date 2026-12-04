import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * DTO preparado para la futura creacion de Centros de Costo (CCO).
 */
export class CreateCcoDto {
  @IsString()
  @IsNotEmpty({ message: 'El codigo es obligatorio' })
  @MaxLength(100)
  codigo!: string;

  @IsString()
  @IsNotEmpty({ message: 'La descripcion es obligatoria' })
  @MaxLength(255)
  des!: string;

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
