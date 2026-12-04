import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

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
 * DTO restringido exclusivamente a los tres campos editables del CCO:
 * completo, localidad y provincia.
 */
export class UpdateCcoDetailsDto {
  @IsOptional()
  @Transform(({ value }) => normalizeNullableText(value))
  @IsString()
  @MaxLength(500)
  completo?: string | null;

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
