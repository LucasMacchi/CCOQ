export interface IEmpresa {
  empresa_id: number;
  nombre: string;
}

/** Servicio disponible en la tabla `public.glpi_sexp_ccoq_servicio`. */
export interface IServicio {
  servicio_id: number;
  nombre: string;
}

export interface ICcoItem {
  cco_id: number;
  codigo: string;
  des: string;
  completo: string | null;
  servicio_id: number | null;
  servicio_nombre: string | null;
  cliente: string | null;
  localidad: string | null;
  provincia: string | null;
  empresa_id: number | null;
  empresa_nombre: string | null;
  habilitado: boolean;
}

export type CcoSortField =
  | 'cco_id'
  | 'codigo'
  | 'des'
  | 'completo'
  | 'servicio'
  | 'cliente'
  | 'localidad'
  | 'provincia'
  | 'empresa'
  | 'habilitado';

export type SortOrder = 'ASC' | 'DESC';

export interface ICcoFilters {
  search: string;
  servicio_id: number | '';
  cliente: string;
  empresa_id: number | '';
  mostrarDeshabilitados: boolean;
}

export interface ICcoQueryParams extends Partial<ICcoFilters> {
  sortBy?: CcoSortField;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

export interface IPaginatedCcoResponse {
  items: ICcoItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IHealthStatus {
  status: 'ok' | 'degraded';
  database: 'connected' | 'disconnected';
  timestamp: string;
}

/** Campos editables permitidos para un CCO existente. */
export interface ICcoEditableDetails {
  completo: string | null;
  servicio_id: number | null;
  localidad: string | null;
  provincia: string | null;
}

/** Datos del usuario autenticado habilitado para editar centros de costo. */
export interface IAuthUser {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
}

/** Credenciales ingresadas en el formulario de autenticación previo a editar. */
export interface ILoginCredentials {
  email: string;
  password: string;
}

/** Sesión temporal de edición almacenada durante la pestaña actual. */
export interface IAuthSession {
  token: string;
  expiresAt: string;
  user: IAuthUser;
}
