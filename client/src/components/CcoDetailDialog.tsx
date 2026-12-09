import BlockIcon from '@mui/icons-material/Block';
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import QrCodeIcon from '@mui/icons-material/QrCode';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { brandColors } from '../theme';
import { ICcoItem } from '../types/cco';

interface ICcoDetailDialogProps {
  item: ICcoItem | null;
  onClose: () => void;
  onCopyCode: (codigo: string) => void;
}

/**
 * Diálogo modal de solo lectura que muestra toda la información detallada de un centro de costo,
 * incluyendo si se encuentra habilitado o deshabilitado.
 */
export function CcoDetailDialog({
  item,
  onClose,
  onCopyCode,
}: ICcoDetailDialogProps) {
  const isDisabled = item ? !item.habilitado : false;

  return (
    <Dialog
      open={Boolean(item)}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="cco-detail-title"
    >
      {item && (
        <>
          <DialogTitle
            id="cco-detail-title"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              borderBottom: `1px solid ${isDisabled ? '#EF9A9A' : brandColors.borderSubtle}`,
              bgcolor: isDisabled ? '#FFEBEE' : undefined,
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Chip
                label={item.codigo}
                sx={{
                  bgcolor: isDisabled ? '#FFCDD2' : brandColors.skyBlueSoft,
                  color: isDisabled ? '#B71C1C' : brandColors.skyBlueDark,
                  fontWeight: 700,
                  fontFamily: 'monospace',
                }}
              />
              <Typography variant="h6" component="span">
                Detalle de Centro de Costo
              </Typography>
            </Stack>
            <IconButton onClick={onClose} size="small" aria-label="Cerrar">
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ py: 3 }}>
            <Stack spacing={2.5}>
              {isDisabled && (
                <Alert
                  severity="error"
                  icon={<BlockIcon />}
                  sx={{
                    bgcolor: '#FFF5F5',
                    borderColor: '#FFCDD2',
                    '& .MuiAlert-icon': { color: '#D32F2F' },
                  }}
                >
                  Este centro de costo se encuentra <strong>deshabilitado</strong> y
                  no puede ser modificado.
                </Alert>
              )}

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Estado
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  {isDisabled ? (
                    <Chip
                      icon={<BlockIcon sx={{ fontSize: 16 }} />}
                      label="Deshabilitado"
                      size="small"
                      sx={{
                        bgcolor: '#FFCDD2',
                        color: '#B71C1C',
                        fontWeight: 600,
                      }}
                    />
                  ) : (
                    <Chip
                      icon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
                      label="Habilitado"
                      size="small"
                      color="success"
                      sx={{ fontWeight: 600 }}
                    />
                  )}
                </Box>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Nombre (des)
                </Typography>
                <Typography variant="h6" sx={{ mt: 0.25 }}>
                  {item.des}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Nombre completo del servicio (completo)
                </Typography>
                <Typography
                  variant="body1"
                  fontWeight={500}
                  color={item.completo ? 'text.primary' : 'text.disabled'}
                  sx={{ mt: 0.25 }}
                >
                  {item.completo || 'Sin especificar'}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Servicio
                </Typography>
                <Typography
                  variant="body1"
                  fontWeight={500}
                  color={item.servicio_nombre ? 'text.primary' : 'text.disabled'}
                  sx={{ mt: 0.25 }}
                >
                  {item.servicio_nombre || 'Sin especificar'}
                </Typography>
              </Box>

              <Divider />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <QrCodeIcon fontSize="small" color="primary" />
                    <Typography variant="caption" color="text.secondary">
                      Codigo
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body1"
                    fontWeight={700}
                    sx={{ mt: 0.5, fontFamily: 'monospace' }}
                  >
                    {item.codigo}
                  </Typography>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <PersonOutlineIcon fontSize="small" color="primary" />
                    <Typography variant="caption" color="text.secondary">
                      Cliente
                    </Typography>
                  </Stack>
                  <Typography variant="body1" fontWeight={500} sx={{ mt: 0.5 }}>
                    {item.cliente || 'Sin cliente asignado'}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <LocationOnOutlinedIcon fontSize="small" color="primary" />
                    <Typography variant="caption" color="text.secondary">
                      Provincia
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body1"
                    fontWeight={500}
                    color={item.provincia ? 'text.primary' : 'text.disabled'}
                    sx={{ mt: 0.5 }}
                  >
                    {item.provincia || 'Sin especificar'}
                  </Typography>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <LocationOnOutlinedIcon fontSize="small" color="primary" />
                    <Typography variant="caption" color="text.secondary">
                      Localidad
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body1"
                    fontWeight={500}
                    color={item.localidad ? 'text.primary' : 'text.disabled'}
                    sx={{ mt: 0.5 }}
                  >
                    {item.localidad || 'Sin especificar'}
                  </Typography>
                </Box>
              </Stack>

              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: isDisabled ? '#FFEBEE' : '#F8FBFE',
                  border: `1px solid ${isDisabled ? '#EF9A9A' : brandColors.borderSubtle}`,
                }}
              >
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <BusinessIcon fontSize="small" color="secondary" />
                  <Typography variant="caption" color="text.secondary">
                    Empresa asociada
                  </Typography>
                </Stack>
                <Typography variant="body1" fontWeight={600} sx={{ mt: 0.5 }}>
                  {item.empresa_nombre || 'Sin empresa asociada'}
                </Typography>
                {item.empresa_id !== null && (
                  <Typography variant="caption" color="text.secondary">
                    ID Empresa: {item.empresa_id}
                  </Typography>
                )}
              </Box>
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{
              px: 3,
              py: 2,
              borderTop: `1px solid ${brandColors.borderSubtle}`,
              justifyContent: 'space-between',
            }}
          >
            <Button
              startIcon={<ContentCopyIcon />}
              onClick={() => onCopyCode(item.codigo)}
              variant="outlined"
              color="primary"
            >
              Copiar codigo
            </Button>
            <Button onClick={onClose} variant="contained" color="secondary">
              Cerrar
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}
