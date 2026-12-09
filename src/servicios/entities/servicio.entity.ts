import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CentroCosto } from '../../cco/entities/centro-costo.entity';

/**
 * Entidad de solo lectura mapeada a la tabla `public.glpi_sexp_ccoq_servicio`.
 */
@Entity({ name: 'glpi_sexp_ccoq_servicio', schema: 'public' })
export class Servicio {
  @PrimaryGeneratedColumn({ name: 'servicio_id', type: 'integer' })
  servicio_id!: number;

  @Column({ name: 'nombre', type: 'varchar', length: 255 })
  nombre!: string;

  @OneToMany(() => CentroCosto, (cco) => cco.servicio)
  centrosCosto?: CentroCosto[];
}
