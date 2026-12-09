import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

/**
 * Normaliza un valor de texto opcional recortando espacios y convirtiendo cadenas vacías en null.
 */
function normalizeNullableText(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return value as string;
}

/**
 * Normaliza un identificador numérico opcional permitiendo null para limpiar la relación.
 */
function normalizeNullableId(value: unknown): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  return Number(value);
}

/**
 * DTO restringido exclusivamente a los campos editables del CCO:
 * completo, servicio_id, localidad y provincia.
 */
export class UpdateCcoDetailsDto {
  @IsOptional()
  @Transform(({ value }) => normalizeNullableText(value))
  @IsString()
  @MaxLength(500)
  completo?: string | null;

  @IsOptional()
  @Transform(({ value }) => normalizeNullableId(value))
  @IsInt()
  @Min(1)
  servicio_id?: number | null;

  @IsOptional()
  @Transform(({ value }) => normalizeNullableText(value))
  @IsString()
  @MaxLength(255)
  localidad?: string | null;

  @IsOptional()
  @Transform(({ value }) => normalizeNullableText(value))
  @IsString()
  @MaxLength(255)
  provincia?: string | null;
}
