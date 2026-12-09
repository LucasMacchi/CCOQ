import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Empresa } from '../../empresas/entities/empresa.entity';
import { Servicio } from '../../servicios/entities/servicio.entity';

@Entity({ name: 'glpi_sexp_contrataciones_cco' })
export class CentroCosto {
  @PrimaryGeneratedColumn({ name: 'cco_id', type: 'integer' })
  cco_id!: number;

  @Column({ name: 'codigo', type: 'bigint' })
  codigo!: string;

  @Column({ name: 'des', type: 'varchar' })
  des!: string;

  @Column({ name: 'cliente', type: 'varchar' })
  cliente!: string;

  @Column({ name: 'empresa_id', type: 'integer' })
  empresa_id!: number;

  @Column({ name: 'completo', type: 'varchar', nullable: true })
  completo!: string | null;

  @Column({ name: 'servicio_id', type: 'integer', nullable: true })
  servicio_id!: number | null;

  @Column({ name: 'localidad', type: 'varchar', nullable: true })
  localidad!: string | null;

  @Column({ name: 'provincia', type: 'varchar', nullable: true })
  provincia!: string | null;

  @Column({ name: 'habilitado', type: 'boolean', default: true })
  habilitado!: boolean;

  @ManyToOne(() => Empresa, (empresa) => empresa.centrosCosto, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'empresa_id', referencedColumnName: 'empresa_id' })
  empresa?: Empresa | null;

  @ManyToOne(() => Servicio, (servicio) => servicio.centrosCosto, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'servicio_id', referencedColumnName: 'servicio_id' })
  servicio?: Servicio | null;
}
