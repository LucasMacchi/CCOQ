import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CentroCosto } from '../../cco/entities/centro-costo.entity';

@Entity({ name: 'glpi_sexp_empresa_1' })
export class Empresa {
  @PrimaryGeneratedColumn({ name: 'empresa_id', type: 'integer' })
  empresa_id!: number;

  @Column({ name: 'nombre', type: 'varchar', length: 255 })
  nombre!: string;

  @OneToMany(() => CentroCosto, (cco) => cco.empresa)
  centrosCosto?: CentroCosto[];
}
