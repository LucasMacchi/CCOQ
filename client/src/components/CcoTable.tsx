import BlockIcon from '@mui/icons-material/Block';
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EditIcon from '@mui/icons-material/Edit';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  Box,
  Chip,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from '@mui/material';
import { brandColors } from '../theme';
import { ICcoItem, CcoSortField, SortOrder } from '../types/cco';

interface ICcoTableProps {
  items: ICcoItem[];
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  sortBy: CcoSortField;
  sortOrder: SortOrder;
  onSortChange: (field: CcoSortField) => void;
  onPageChange: (newPage: number) => void;
  onLimitChange: (newLimit: number) => void;
  onSelectItem: (item: ICcoItem) => void;
  onEditItem: (item: ICcoItem) => void;
  onCopyCode: (codigo: string) => void;
}

interface IColumnDef {
  id: CcoSortField;
  label: string;
  width?: string | number;
}

const COLUMNS: IColumnDef[] = [
  { id: 'cco_id', label: 'ID', width: 72 },
  { id: 'codigo', label: 'Codigo', width: 120 },
  { id: 'des', label: 'CCO Bejerman (Nombre completo abajo)' },
  { id: 'servicio', label: 'Servicio', width: '13%' },
  { id: 'cliente', label: 'Cliente', width: '13%' },
  { id: 'provincia', label: 'Ubicacion', width: '10%' },
  { id: 'empresa', label: 'Empresa', width: '14%' },
  { id: 'habilitado', label: 'Habilitado', width: 125 },
];

/** Paleta rojo claro para filas de centros de costo deshabilitados. */
const DISABLED_ROW_BG = '#FFEBEE';
const DISABLED_ROW_HOVER_BG = '#FFE0E2';
const DISABLED_BORDER_COLOR = '#EF9A9A';
const DISABLED_TEXT_COLOR = '#B71C1C';

/**
 * Tabla paginada y ordenable de centros de costo con acciones rápidas de copia, detalle y edición.
 * Las filas de CCOs deshabilitados se colorean en rojo claro y bloquean la edición.
 */
export function CcoTable({
  items,
  total,
  page,
  limit,
  loading,
  sortBy,
  sortOrder,
  onSortChange,
  onPageChange,
  onLimitChange,
  onSelectItem,
  onEditItem,
  onCopyCode,
}: ICcoTableProps) {
  return (
    <Paper sx={{ overflow: 'hidden' }}>
      <Box sx={{ height: 3, bgcolor: 'transparent' }}>
        {loading && <LinearProgress color="primary" sx={{ height: 3 }} />}
      </Box>

      <TableContainer sx={{ maxHeight: { xs: 'none', md: '82vh' } }}>
        <Table stickyHeader size="small" aria-label="Listado de centros de costo">
          <TableHead>
            <TableRow>
              {COLUMNS.map((col) => (
                <TableCell
                  key={col.id}
                  sx={{ width: col.width, py: 1.5 }}
                  sortDirection={
                    sortBy === col.id
                      ? (sortOrder.toLowerCase() as 'asc' | 'desc')
                      : false
                  }
                >
                  <TableSortLabel
                    active={sortBy === col.id}
                    direction={
                      sortBy === col.id
                        ? (sortOrder.toLowerCase() as 'asc' | 'desc')
                        : 'asc'
                    }
                    onClick={() => onSortChange(col.id)}
                  >
                    {col.label}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell align="right" sx={{ width: 108, py: 1.5 }}>
                Acciones
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 7 }}>
                  <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                    {loading
                      ? 'Cargando centros de costo...'
                      : 'No se encontraron centros de costo'}
                  </Typography>
                  {!loading && (
                    <Typography variant="body2" color="text.secondary">
                      Proba ajustando o limpiando los filtros de busqueda.
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              items.map((row) => {
                const locationText = [row.localidad, row.provincia]
                  .filter(Boolean)
                  .join(', ');
                const isDisabled = !row.habilitado;

                return (
                  <TableRow
                    key={row.cco_id}
                    hover
                    onClick={() => onSelectItem(row)}
                    sx={{
                      cursor: 'pointer',
                      bgcolor: isDisabled ? DISABLED_ROW_BG : undefined,
                      boxShadow: isDisabled
                        ? `inset 4px 0 0 ${DISABLED_BORDER_COLOR}`
                        : undefined,
                      '&:hover': {
                        backgroundColor: isDisabled
                          ? DISABLED_ROW_HOVER_BG
                          : '#F5FAFF',
                      },
                    }}
                  >
                    <TableCell>
                      <Typography
                        variant="body2"
                        color={isDisabled ? DISABLED_TEXT_COLOR : 'text.secondary'}
                        sx={{ fontFamily: 'monospace', fontWeight: 500 }}
                      >
                        #{row.cco_id}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <Chip
                          label={row.codigo}
                          size="small"
                          sx={{
                            bgcolor: isDisabled
                              ? '#FFCDD2'
                              : brandColors.skyBlueSoft,
                            color: isDisabled
                              ? DISABLED_TEXT_COLOR
                              : brandColors.skyBlueDark,
                            fontWeight: 700,
                            fontFamily: 'monospace',
                            borderRadius: 1.5,
                          }}
                        />
                        <Tooltip title="Copiar codigo">
                          <IconButton
                            size="small"
                            aria-label={`Copiar codigo ${row.codigo}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onCopyCode(row.codigo);
                            }}
                            sx={{
                              color: isDisabled
                                ? DISABLED_TEXT_COLOR
                                : brandColors.charcoalLight,
                            }}
                          >
                            <ContentCopyIcon sx={{ fontSize: 15 }} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Box sx={{ py: 0.25 }}>
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          sx={{
                            color: isDisabled ? DISABLED_TEXT_COLOR : undefined,
                          }}
                        >
                          {row.des}
                        </Typography>
                        {row.completo && (
                          <Typography
                            variant="caption"
                            color={
                              isDisabled
                                ? DISABLED_TEXT_COLOR
                                : 'text.secondary'
                            }
                            sx={{ display: 'block', mt: 0.25 }}
                          >
                            {row.completo}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>

                    <TableCell>
                      {row.servicio_nombre ? (
                        <Typography
                          variant="body2"
                          sx={{
                            color: isDisabled ? DISABLED_TEXT_COLOR : undefined,
                          }}
                        >
                          {row.servicio_nombre}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      {row.cliente ? (
                        <Typography
                          variant="body2"
                          sx={{
                            color: isDisabled ? DISABLED_TEXT_COLOR : undefined,
                          }}
                        >
                          {row.cliente}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      {locationText ? (
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                          <LocationOnOutlinedIcon
                            sx={{
                              fontSize: 15,
                              color: isDisabled
                                ? DISABLED_TEXT_COLOR
                                : brandColors.skyBlueDark,
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              color: isDisabled
                                ? DISABLED_TEXT_COLOR
                                : undefined,
                            }}
                          >
                            {locationText}
                          </Typography>
                        </Stack>
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          —
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      {row.empresa_nombre ? (
                        <Chip
                          icon={<BusinessIcon sx={{ fontSize: 15 }} />}
                          label={row.empresa_nombre}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: isDisabled
                              ? DISABLED_BORDER_COLOR
                              : brandColors.borderSubtle,
                            color: isDisabled
                              ? DISABLED_TEXT_COLOR
                              : brandColors.charcoalDark,
                            bgcolor: isDisabled ? '#FFF5F5' : '#FAFBFD',
                            fontWeight: 500,
                          }}
                        />
                      ) : row.empresa_id ? (
                        <Typography variant="body2" color="text.secondary">
                          Empresa #{row.empresa_id}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          Sin empresa
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      {isDisabled ? (
                        <Chip
                          icon={<BlockIcon sx={{ fontSize: 15 }} />}
                          label="Deshabilitado"
                          size="small"
                          sx={{
                            bgcolor: '#FFCDD2',
                            color: DISABLED_TEXT_COLOR,
                            fontWeight: 600,
                          }}
                        />
                      ) : (
                        <Chip
                          icon={<CheckCircleOutlineIcon sx={{ fontSize: 15 }} />}
                          label="Habilitado"
                          size="small"
                          color="success"
                          variant="outlined"
                          sx={{ fontWeight: 600 }}
                        />
                      )}
                    </TableCell>

                    <TableCell align="right">
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="flex-end"
                        spacing={0.5}
                      >
                        <Tooltip title="Ver detalle del CCO">
                          <IconButton
                            size="small"
                            color="primary"
                            aria-label={`Ver detalle ${row.codigo}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectItem(row);
                            }}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip
                          title={
                            isDisabled
                              ? 'CCO deshabilitado — no se puede modificar'
                              : 'Editar completo, servicio, localidad y provincia'
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              color={isDisabled ? 'default' : 'secondary'}
                              aria-label={`Editar ${row.codigo}`}
                              disabled={isDisabled}
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditItem(row);
                              }}
                            >
                              {isDisabled ? (
                                <BlockIcon fontSize="small" />
                              ) : (
                                <EditIcon fontSize="small" />
                              )}
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={total}
        page={Math.max(0, page - 1)}
        onPageChange={(_, nextZeroBasedPage) =>
          onPageChange(nextZeroBasedPage + 1)
        }
        rowsPerPage={limit}
        onRowsPerPageChange={(e) => onLimitChange(Number(e.target.value))}
        rowsPerPageOptions={[10, 25, 50, 100]}
        labelRowsPerPage="Filas por pagina:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} de ${count !== -1 ? count : `mas de ${to}`}`
        }
        sx={{
          borderTop: `1px solid ${brandColors.borderSubtle}`,
          bgcolor: '#FAFCFE',
        }}
      />
    </Paper>
  );
}
