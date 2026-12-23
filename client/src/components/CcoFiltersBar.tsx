import ClearIcon from '@mui/icons-material/Clear';
import DownloadIcon from '@mui/icons-material/Download';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import {
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Grid2,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { brandColors } from '../theme';
import { ICcoFilters, IEmpresa, IServicio } from '../types/cco';

interface ICcoFiltersBarProps {
  filters: ICcoFilters;
  empresas: IEmpresa[];
  selectedEmpresaFallback?: IEmpresa;
  clientes: string[];
  servicios: IServicio[];
  selectedServicioFallback?: IServicio;
  activeFilterCount: number;
  exportingCsv: boolean;
  canExport: boolean;
  onChange: <K extends keyof ICcoFilters>(key: K, value: ICcoFilters[K]) => void;
  onReset: () => void;
  onExportCsv: () => void;
}

/**
 * Barra de filtros combinables para buscar centros de costo por texto general, servicio, cliente, empresa y estado.
 */
export function CcoFiltersBar({
  filters,
  empresas,
  selectedEmpresaFallback,
  clientes,
  servicios,
  selectedServicioFallback,
  activeFilterCount,
  exportingCsv,
  canExport,
  onChange,
  onReset,
  onExportCsv,
}: ICcoFiltersBarProps) {
  const hasMissingSelectedEmpresa =
    filters.empresa_id !== '' &&
    !empresas.some((emp) => emp.empresa_id === filters.empresa_id);

  const hasMissingSelectedServicio =
    filters.servicio_id !== '' &&
    !servicios.some((serv) => serv.servicio_id === filters.servicio_id);

  return (
    <Paper sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
        sx={{ mb: 2 }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <FilterListIcon sx={{ color: brandColors.skyBlueDark }} />
          <Typography variant="subtitle1" fontWeight={700}>
            Filtros de busqueda
          </Typography>
          {activeFilterCount > 0 && (
            <Chip
              label={`${activeFilterCount} activo${activeFilterCount > 1 ? 's' : ''}`}
              size="small"
              color="primary"
              sx={{ height: 22, fontWeight: 600 }}
            />
          )}
        </Stack>

        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
          <Button
            size="small"
            variant="contained"
            color="success"
            startIcon={
              exportingCsv ? (
                <CircularProgress size={14} color="inherit" />
              ) : (
                <DownloadIcon />
              )
            }
            disabled={!canExport || exportingCsv}
            onClick={onExportCsv}
          >
            {exportingCsv ? 'Exportando...' : 'Descargar CSV'}
          </Button>

          <Button
            size="small"
            variant="outlined"
            color="secondary"
            startIcon={<FilterAltOffIcon />}
            disabled={activeFilterCount === 0}
            onClick={onReset}
          >
            Limpiar filtros
          </Button>
        </Stack>
      </Stack>

      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <TextField
            fullWidth
            size="small"
            label="Busqueda general"
            placeholder="Codigo, nombre, completo, servicio, cliente, ubicacion o empresa..."
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: filters.search ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Limpiar busqueda general"
                      onClick={() => onChange('search', '')}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />
        </Grid2>

        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="servicio-filter-label">Servicio</InputLabel>
            <Select
              labelId="servicio-filter-label"
              label="Servicio"
              value={filters.servicio_id}
              onChange={(e) => {
                const raw = e.target.value;
                onChange('servicio_id', raw === '' ? '' : Number(raw));
              }}
            >
              <MenuItem value="">
                <Box component="span" sx={{ color: 'text.secondary' }}>
                  Todos los servicios
                </Box>
              </MenuItem>
              {hasMissingSelectedServicio && (
                <MenuItem value={filters.servicio_id}>
                  {selectedServicioFallback?.nombre ??
                    `Servicio #${filters.servicio_id}`}{' '}
                  (sin coincidencias)
                </MenuItem>
              )}
              {servicios.map((serv) => (
                <MenuItem key={serv.servicio_id} value={serv.servicio_id}>
                  {serv.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid2>

        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <Autocomplete
            freeSolo
            openOnFocus
            forcePopupIcon
            size="small"
            options={clientes}
            inputValue={filters.cliente}
            onInputChange={(_, newInputValue) =>
              onChange('cliente', newInputValue)
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Cliente"
                placeholder="Todos los clientes"
              />
            )}
          />
        </Grid2>

        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="empresa-filter-label">Empresa</InputLabel>
            <Select
              labelId="empresa-filter-label"
              label="Empresa"
              value={filters.empresa_id}
              onChange={(e) => {
                const raw = e.target.value;
                onChange('empresa_id', raw === '' ? '' : Number(raw));
              }}
            >
              <MenuItem value="">
                <Box component="span" sx={{ color: 'text.secondary' }}>
                  Todas las empresas
                </Box>
              </MenuItem>
              {hasMissingSelectedEmpresa && (
                <MenuItem value={filters.empresa_id}>
                  {selectedEmpresaFallback?.nombre ??
                    `Empresa #${filters.empresa_id}`}{' '}
                  (sin coincidencias)
                </MenuItem>
              )}
              {empresas.map((emp) => (
                <MenuItem key={emp.empresa_id} value={emp.empresa_id}>
                  {emp.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid2>
      </Grid2>

      <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center' }}>
        <FormControlLabel
          control={
            <Checkbox
              size="small"
              checked={filters.mostrarDeshabilitados}
              onChange={(e) =>
                onChange('mostrarDeshabilitados', e.target.checked)
              }
            />
          }
          label={
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Mostrar deshabilitados
            </Typography>
          }
        />
      </Box>
    </Paper>
  );
}
