import ApartmentIcon from '@mui/icons-material/Apartment';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import {
  Alert,
  Box,
  Container,
  Grid2,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CcoDetailDialog } from './components/CcoDetailDialog';
import { CcoEditDialog } from './components/CcoEditDialog';
import { CcoFiltersBar } from './components/CcoFiltersBar';
import { CcoTable } from './components/CcoTable';
import { HeaderBar } from './components/HeaderBar';
import { useDebounce } from './hooks/useDebounce';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from './services/authStorage';
import {
  ApiRequestError,
  exportCcosCsv,
  fetchCcos,
  fetchClientes,
  fetchCurrentEditUser,
  fetchEmpresas,
  fetchHealth,
  fetchServicios,
} from './services/ccoApi';
import { brandColors } from './theme';
import {
  IAuthSession,
  ICcoFilters,
  ICcoItem,
  CcoSortField,
  IEmpresa,
  IHealthStatus,
  IServicio,
  SortOrder,
} from './types/cco';

const INITIAL_FILTERS: ICcoFilters = {
  search: '',
  servicio_id: '',
  cliente: '',
  empresa_id: '',
  mostrarDeshabilitados: false,
};

/**
 * Componente principal de la aplicación de consulta y edición de centros de costo.
 */
export function App() {
  const [filters, setFilters] = useState<ICcoFilters>(INITIAL_FILTERS);
  const debouncedFilters = useDebounce(filters, 280);

  const [sortBy, setSortBy] = useState<CcoSortField>('codigo');
  const [sortOrder, setSortOrder] = useState<SortOrder>('ASC');
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(25);

  const [items, setItems] = useState<ICcoItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [empresas, setEmpresas] = useState<IEmpresa[]>([]);
  const [empresaCatalog, setEmpresaCatalog] = useState<Record<number, IEmpresa>>({});
  const [clientes, setClientes] = useState<string[]>([]);
  const [servicios, setServicios] = useState<IServicio[]>([]);
  const [servicioCatalogMap, setServicioCatalogMap] = useState<
    Record<number, IServicio>
  >({});
  const [serviciosCatalogo, setServiciosCatalogo] = useState<IServicio[]>([]);
  const [health, setHealth] = useState<IHealthStatus | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [exportingCsv, setExportingCsv] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<ICcoItem | null>(null);
  const [editingItem, setEditingItem] = useState<ICcoItem | null>(null);
  const [authSession, setAuthSession] = useState<IAuthSession | null>(() =>
    loadAuthSession(),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count++;
    if (filters.servicio_id !== '') count++;
    if (filters.cliente.trim()) count++;
    if (filters.empresa_id !== '') count++;
    if (filters.mostrarDeshabilitados) count++;
    return count;
  }, [filters]);

  /** Carga el estado de salud de la base de datos al iniciar la aplicación. */
  const loadHealth = useCallback(async (signal?: AbortSignal) => {
    try {
      const healthData = await fetchHealth(signal);
      setHealth(healthData);
    } catch {
      setHealth({
        status: 'degraded',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadHealth(controller.signal);
    return () => controller.abort();
  }, [loadHealth, reloadNonce]);

  /** Verifica al montar si una sesión almacenada previamente en la pestaña sigue siendo válida en el servidor. */
  useEffect(() => {
    const initialSession = loadAuthSession();
    if (!initialSession) return;

    const controller = new AbortController();
    fetchCurrentEditUser(initialSession.token, controller.signal).catch(
      (err) => {
        if ((err as Error).name === 'AbortError') return;
        if (
          err instanceof ApiRequestError &&
          (err.status === 401 || err.status === 403)
        ) {
          clearAuthSession();
          setAuthSession(null);
        }
      },
    );
    return () => controller.abort();
  }, []);

  /** Carga el catálogo completo de servicios disponibles para asignación en edición. */
  useEffect(() => {
    const controller = new AbortController();
    fetchServicios({ all: true }, controller.signal)
      .then((data) => {
        setServiciosCatalogo(data);
        setServicioCatalogMap((prev) => {
          const next = { ...prev };
          for (const serv of data) {
            next[serv.servicio_id] = serv;
          }
          return next;
        });
      })
      .catch((err) => {
        if ((err as Error).name === 'AbortError') return;
      });
    return () => controller.abort();
  }, [reloadNonce]);

  /** Recarga las opciones de empresas, clientes y servicios según los filtros activos (concatenación cruzada). */
  useEffect(() => {
    const controller = new AbortController();

    const empresasParams = {
      search: debouncedFilters.search || undefined,
      servicio_id: debouncedFilters.servicio_id || undefined,
      cliente: debouncedFilters.cliente || undefined,
      mostrarDeshabilitados: debouncedFilters.mostrarDeshabilitados,
    };
    const clientesParams = {
      search: debouncedFilters.search || undefined,
      servicio_id: debouncedFilters.servicio_id || undefined,
      empresa_id: debouncedFilters.empresa_id || undefined,
      mostrarDeshabilitados: debouncedFilters.mostrarDeshabilitados,
    };
    const serviciosParams = {
      search: debouncedFilters.search || undefined,
      cliente: debouncedFilters.cliente || undefined,
      empresa_id: debouncedFilters.empresa_id || undefined,
      mostrarDeshabilitados: debouncedFilters.mostrarDeshabilitados,
    };

    Promise.all([
      fetchEmpresas(empresasParams, controller.signal),
      fetchClientes(clientesParams, controller.signal),
      fetchServicios(serviciosParams, controller.signal),
    ])
      .then(([empresasData, clientesData, serviciosData]) => {
        setEmpresas(empresasData);
        setEmpresaCatalog((prev) => {
          const next = { ...prev };
          for (const emp of empresasData) {
            next[emp.empresa_id] = emp;
          }
          return next;
        });
        setClientes(clientesData);
        setServicios(serviciosData);
        setServicioCatalogMap((prev) => {
          const next = { ...prev };
          for (const serv of serviciosData) {
            next[serv.servicio_id] = serv;
          }
          return next;
        });
      })
      .catch((err) => {
        if ((err as Error).name === 'AbortError') return;
      });

    return () => controller.abort();
  }, [debouncedFilters, reloadNonce]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchCcos(
      {
        ...debouncedFilters,
        sortBy,
        sortOrder,
        page,
        limit,
      },
      controller.signal,
    )
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        setError(
          err.message ||
            'No se pudo consultar la base de datos de centros de costo.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedFilters, sortBy, sortOrder, page, limit, reloadNonce]);

  /** Actualiza un filtro específico y reinicia la paginación a la primera página. */
  const handleFilterChange = <K extends keyof ICcoFilters>(
    key: K,
    value: ICcoFilters[K],
  ) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  /** Restablece todos los filtros a su estado inicial y vuelve a la primera página. */
  const handleResetFilters = () => {
    setPage(1);
    setFilters(INITIAL_FILTERS);
  };

  /** Descarga un CSV con todos los centros de costo que coinciden con los filtros actuales. */
  const handleExportCsv = async () => {
    if (exportingCsv) return;
    setExportingCsv(true);

    try {
      const blob = await exportCcosCsv({
        ...filters,
        sortBy,
        sortOrder,
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `centros-de-costo-${dateStamp}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setToastMessage('CSV descargado correctamente');
    } catch (err) {
      setError(
        (err as Error).message ||
          'No se pudo exportar el listado de centros de costo a CSV.',
      );
    } finally {
      setExportingCsv(false);
    }
  };

  /** Cambia el campo o la dirección de ordenamiento de la tabla de centros de costo. */
  const handleSortChange = (field: CcoSortField) => {
    setPage(1);
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  /** Copia el código del centro de costo al portapapeles y muestra una notificación. */
  const handleCopyCode = async (codigo: string) => {
    try {
      await navigator.clipboard.writeText(codigo);
    } catch {
      // Notificar al usuario incluso si falla el acceso al portapapeles
    }
    setToastMessage(`Codigo ${codigo} copiado al portapapeles`);
  };

  /** Guarda la sesión temporal de edición tras validar credenciales del usuario. */
  const handleAuthenticated = (session: IAuthSession) => {
    saveAuthSession(session);
    setAuthSession(session);
  };

  /** Cierra y limpia la sesión temporal de edición. */
  const handleLogout = () => {
    clearAuthSession();
    setAuthSession(null);
  };

  /** Refleja en el estado local un centro de costo editado y cierra el diálogo de edición. */
  const handleSavedEdit = (updated: ICcoItem) => {
    setItems((prev) =>
      prev.map((row) => (row.cco_id === updated.cco_id ? updated : row)),
    );
    setSelectedItem((prev) =>
      prev && prev.cco_id === updated.cco_id ? updated : prev,
    );
    setEditingItem(null);
    setToastMessage(`Centro de costo ${updated.codigo} actualizado`);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: brandColors.surfaceBg,
      }}
    >
      <HeaderBar
        health={health}
        loading={loading}
        authSession={authSession}
        onRefresh={() => setReloadNonce((n) => n + 1)}
        onLogout={() => {
          handleLogout();
          setToastMessage('Sesion de edicion cerrada');
        }}
      />

      <Container maxWidth="xl" sx={{ py: 3, flex: 1 }}>
        <Stack spacing={2.5}>
          <Grid2 container spacing={2}>
            <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 2 }}>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Box
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      bgcolor: brandColors.skyBlueSoft,
                      color: brandColors.skyBlueDark,
                      display: 'flex',
                    }}
                  >
                    <FormatListNumberedIcon />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Centros de costo encontrados
                    </Typography>
                    <Typography variant="h5">{total}</Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid2>

            <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
              <Paper sx={{ p: 2 }}>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Box
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      bgcolor: '#F1F3F5',
                      color: brandColors.charcoalDark,
                      display: 'flex',
                    }}
                  >
                    <ApartmentIcon />
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Empresas con CCO
                    </Typography>
                    <Typography variant="h5">{empresas.length}</Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid2>
          </Grid2>

          {error && (
            <Alert severity="error" variant="outlined" sx={{ bgcolor: '#FFF5F5' }}>
              {error}
            </Alert>
          )}

          <CcoFiltersBar
            filters={filters}
            empresas={empresas}
            selectedEmpresaFallback={
              filters.empresa_id !== ''
                ? empresaCatalog[filters.empresa_id]
                : undefined
            }
            clientes={clientes}
            servicios={servicios}
            selectedServicioFallback={
              filters.servicio_id !== ''
                ? servicioCatalogMap[filters.servicio_id]
                : undefined
            }
            activeFilterCount={activeFilterCount}
            exportingCsv={exportingCsv}
            canExport={total > 0 && !loading}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            onExportCsv={handleExportCsv}
          />

          <CcoTable
            items={items}
            total={total}
            page={page}
            limit={limit}
            loading={loading}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSortChange={handleSortChange}
            onPageChange={setPage}
            onLimitChange={(newLimit) => {
              setPage(1);
              setLimit(newLimit);
            }}
            onSelectItem={setSelectedItem}
            onEditItem={(item) => {
              if (!item.habilitado) {
                setToastMessage(
                  `El centro de costo ${item.codigo} esta deshabilitado y no se puede modificar`,
                );
                return;
              }
              setEditingItem(item);
            }}
            onCopyCode={handleCopyCode}
          />
        </Stack>
      </Container>

      <Box
        component="footer"
        sx={{
          py: 2,
          px: 2,
          textAlign: 'center',
          borderTop: `1px solid ${brandColors.borderSubtle}`,
          bgcolor: '#FFFFFF',
        }}
      >
        <Typography variant="caption" color="text.secondary">
          Soluciones &amp; Servicios — Consulta de Centros de Costo (CCO)
        </Typography>
      </Box>

      <CcoDetailDialog
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onCopyCode={handleCopyCode}
      />

      <CcoEditDialog
        item={editingItem}
        serviciosCatalogo={serviciosCatalogo}
        authSession={authSession}
        onAuthenticated={handleAuthenticated}
        onLogout={handleLogout}
        onClose={() => setEditingItem(null)}
        onSaved={handleSavedEdit}
      />

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={2500}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ''}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

export default App;
