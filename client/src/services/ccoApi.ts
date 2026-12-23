import {
  IAuthSession,
  IAuthUser,
  ICcoEditableDetails,
  ICcoItem,
  ICcoQueryParams,
  IEmpresa,
  IHealthStatus,
  ILoginCredentials,
  IPaginatedCcoResponse,
  IServicio,
} from '../types/cco';

const API_BASE = '/api';

/** Error HTTP de la API que conserva el código de estado para manejar expiración de sesión. */
export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

/**
 * Ejecuta una petición HTTP y parsea la respuesta JSON, lanzando un error legible si falla.
 */
async function requestJson<T>(
  url: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    let message = `Error ${response.status} al consultar el servidor`;
    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // Ignorar cuerpos de error que no son JSON
    }
    throw new ApiRequestError(message, response.status);
  }
  return (await response.json()) as T;
}

/**
 * Descarga en formato CSV todos los centros de costo que coinciden con los filtros y ordenamiento activos.
 */
export async function exportCcosCsv(
  params: ICcoQueryParams,
  signal?: AbortSignal,
): Promise<Blob> {
  const { page: _page, limit: _limit, ...filterParams } = params;
  const query = buildFilterQuery(filterParams);
  const response = await fetch(
    `${API_BASE}/cco/export${query ? `?${query}` : ''}`,
    { signal },
  );

  if (!response.ok) {
    let message = `Error ${response.status} al exportar el CSV`;
    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // Ignorar cuerpos de error que no son JSON
    }
    throw new ApiRequestError(message, response.status);
  }

  return response.blob();
}

/**
 * Consulta los centros de costo paginados aplicando los filtros y ordenamiento seleccionados.
 */
export async function fetchCcos(
  params: ICcoQueryParams,
  signal?: AbortSignal,
): Promise<IPaginatedCcoResponse> {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) searchParams.set('search', params.search.trim());
  if (params.servicio_id !== undefined && params.servicio_id !== '') {
    searchParams.set('servicio_id', String(params.servicio_id));
  }
  if (params.cliente?.trim()) searchParams.set('cliente', params.cliente.trim());
  if (params.empresa_id !== undefined && params.empresa_id !== '') {
    searchParams.set('empresa_id', String(params.empresa_id));
  }
  if (params.mostrarDeshabilitados !== undefined) {
    searchParams.set(
      'mostrarDeshabilitados',
      String(params.mostrarDeshabilitados),
    );
  }
  if (params.sortBy) searchParams.set('sortBy', params.sortBy);
  if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder);
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));

  const query = searchParams.toString();
  return requestJson<IPaginatedCcoResponse>(
    `${API_BASE}/cco${query ? `?${query}` : ''}`,
    { signal },
  );
}

/**
 * Obtiene un centro de costo individual por su identificador interno.
 */
export async function fetchCcoById(
  ccoId: number,
  signal?: AbortSignal,
): Promise<ICcoItem> {
  return requestJson<ICcoItem>(`${API_BASE}/cco/${ccoId}`, { signal });
}

/**
 * Autentica un usuario activo para habilitar la edición de centros de costo.
 */
export async function loginForEdit(
  payload: ILoginCredentials,
): Promise<IAuthSession> {
  return requestJson<IAuthSession>(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

/**
 * Valida en el servidor si el token de sesión temporal continúa vigente.
 */
export async function fetchCurrentEditUser(
  token: string,
  signal?: AbortSignal,
): Promise<IAuthUser> {
  return requestJson<IAuthUser>(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
}

/**
 * Actualiza los detalles editables (completo, localidad y provincia) de un centro de costo.
 */
export async function updateCcoDetails(
  ccoId: number,
  payload: ICcoEditableDetails,
  token: string,
): Promise<ICcoItem> {
  return requestJson<ICcoItem>(`${API_BASE}/cco/${ccoId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

/**
 * Construye una cadena de consulta URL a partir de parámetros de filtro de CCO.
 */
function buildFilterQuery(params: Partial<ICcoQueryParams>): string {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) searchParams.set('search', params.search.trim());
  if (params.servicio_id !== undefined && params.servicio_id !== '') {
    searchParams.set('servicio_id', String(params.servicio_id));
  }
  if (params.cliente?.trim()) searchParams.set('cliente', params.cliente.trim());
  if (params.empresa_id !== undefined && params.empresa_id !== '') {
    searchParams.set('empresa_id', String(params.empresa_id));
  }
  if (params.mostrarDeshabilitados !== undefined) {
    searchParams.set(
      'mostrarDeshabilitados',
      String(params.mostrarDeshabilitados),
    );
  }
  if (params.sortBy) searchParams.set('sortBy', params.sortBy);
  if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder);
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));

  return searchParams.toString();
}

/**
 * Parámetros opcionales para filtrar las empresas según los filtros activos del usuario.
 */
export interface IFetchEmpresasParams {
  search?: string;
  servicio_id?: number | '';
  cliente?: string;
  mostrarDeshabilitados?: boolean;
}

/**
 * Obtiene la lista de empresas que poseen centros de costo coincidentes con los filtros activos.
 */
export async function fetchEmpresas(
  params: IFetchEmpresasParams = {},
  signal?: AbortSignal,
): Promise<IEmpresa[]> {
  const query = buildFilterQuery(params);
  return requestJson<IEmpresa[]>(
    `${API_BASE}/empresas${query ? `?${query}` : ''}`,
    { signal },
  );
}

/**
 * Parámetros opcionales para filtrar los clientes según los filtros activos del usuario.
 */
export interface IFetchClientesParams {
  search?: string;
  servicio_id?: number | '';
  empresa_id?: number | '';
  mostrarDeshabilitados?: boolean;
}

/**
 * Obtiene la lista de nombres de clientes distintos filtrados por los parámetros activos.
 */
export async function fetchClientes(
  params: IFetchClientesParams = {},
  signal?: AbortSignal,
): Promise<string[]> {
  const query = buildFilterQuery(params);
  return requestJson<string[]>(
    `${API_BASE}/cco/clientes${query ? `?${query}` : ''}`,
    { signal },
  );
}

/**
 * Parámetros opcionales para consultar servicios desde `public.glpi_sexp_ccoq_servicio`.
 */
export interface IFetchServiciosParams {
  search?: string;
  cliente?: string;
  empresa_id?: number | '';
  mostrarDeshabilitados?: boolean;
  all?: boolean;
}

/**
 * Obtiene los servicios desde `public.glpi_sexp_ccoq_servicio`, filtrados o en catálogo completo.
 */
export async function fetchServicios(
  params: IFetchServiciosParams = {},
  signal?: AbortSignal,
): Promise<IServicio[]> {
  const baseQuery = buildFilterQuery(params);
  const searchParams = new URLSearchParams(baseQuery);
  if (params.all) searchParams.set('all', 'true');
  const query = searchParams.toString();
  return requestJson<IServicio[]>(
    `${API_BASE}/servicios${query ? `?${query}` : ''}`,
    { signal },
  );
}

/**
 * Consulta el estado de salud del servidor y la conexión a PostgreSQL.
 */
export async function fetchHealth(signal?: AbortSignal): Promise<IHealthStatus> {
  return requestJson<IHealthStatus>(`${API_BASE}/health`, { signal });
}
