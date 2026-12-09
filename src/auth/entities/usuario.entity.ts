import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Entidad de solo lectura mapeada a la tabla existente `glpi_sexp_users`
 * utilizada para autenticar usuarios habilitados antes de editar un CCO.
 */
@Entity({ name: 'glpi_sexp_users' })
export class Usuario {
  @PrimaryGeneratedColumn({ name: 'user_id', type: 'integer' })
  user_id!: number;

  @Column({ name: 'first_name', type: 'varchar' })
  first_name!: string;

  @Column({ name: 'last_name', type: 'varchar' })
  last_name!: string;

  @Column({ name: 'email', type: 'varchar' })
  email!: string;

  @Column({ name: 'activated', type: 'boolean' })
  activated!: boolean;

  @Column({ name: 'admin', type: 'boolean' })
  admin!: boolean;

  @Column({ name: 'date_activated', type: 'timestamp', nullable: true })
  date_activated!: Date | null;

  @Column({ name: 'password', type: 'varchar' })
  password!: string;

  @Column({ name: 'moderador', type: 'boolean' })
  moderador!: boolean;

  @Column({ name: 'cco', type: 'boolean', default: false })
  cco!: boolean;
}
