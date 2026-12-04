import LogoutIcon from '@mui/icons-material/Logout';
import RefreshIcon from '@mui/icons-material/Refresh';
import StorageIcon from '@mui/icons-material/Storage';
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { brandColors } from '../theme';
import { IAuthSession, IHealthStatus } from '../types/cco';

interface IHeaderBarProps {
  health: IHealthStatus | null;
  loading: boolean;
  authSession: IAuthSession | null;
  onRefresh: () => void;
  onLogout: () => void;
}

/**
 * Barra superior institucional que muestra el logo, el estado de conexión a PostgreSQL,
 * el cierre de sesión de edición (cuando hay sesión activa) y el botón de recarga.
 */
export function HeaderBar({
  health,
  loading,
  authSession,
  onRefresh,
  onLogout,
}: IHeaderBarProps) {
  const isConnected = health?.database === 'connected';

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        bgcolor: '#FFFFFF',
        borderBottom: `3px solid ${brandColors.skyBlue}`,
      }}
    >
      <Container maxWidth="xl">
        <Toolbar
          disableGutters
          sx={{
            py: 1,
            gap: 2,
            justifyContent: 'space-between',
            flexWrap: 'wrap',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              component="img"
              src="/logo.png"
              alt="Soluciones & Servicios"
              sx={{
                height: { xs: 40, sm: 48 },
                width: 'auto',
                objectFit: 'contain',
                display: 'block',
              }}
            />
            <Box
              sx={{
                borderLeft: `2px solid ${brandColors.borderSubtle}`,
                pl: 2,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography
                  variant="h6"
                  component="h1"
                  sx={{ color: brandColors.charcoalDark, lineHeight: 1.2 }}
                >
                  Centros de Costo
                </Typography>
                <Chip
                  label="CCO"
                  size="small"
                  sx={{
                    bgcolor: brandColors.skyBlueSoft,
                    color: brandColors.skyBlueDark,
                    fontWeight: 700,
                    height: 22,
                  }}
                />
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Consulta centralizada de centros de costo por empresa y cliente
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Tooltip
              title={
                health
                  ? `Base de datos: ${isConnected ? 'Conectada' : 'Sin conexion'}`
                  : 'Verificando conexion...'
              }
            >
              <Chip
                icon={<StorageIcon fontSize="small" />}
                label={
                  health === null
                    ? 'Verificando DB...'
                    : isConnected
                      ? 'PostgreSQL conectado'
                      : 'DB desconectada'
                }
                size="small"
                variant="outlined"
                color={
                  health === null ? 'default' : isConnected ? 'primary' : 'error'
                }
                sx={{
                  fontWeight: 600,
                  bgcolor: isConnected ? brandColors.skyBlueSoft : undefined,
                }}
              />
            </Tooltip>

            {authSession && (
              <Tooltip
                title={`Sesion activa: ${authSession.user.first_name} ${authSession.user.last_name} (${authSession.user.email})`}
              >
                <Button
                  size="small"
                  variant="outlined"
                  color="secondary"
                  startIcon={<LogoutIcon fontSize="small" />}
                  onClick={onLogout}
                  sx={{ fontWeight: 600 }}
                >
                  Cerrar sesion
                </Button>
              </Tooltip>
            )}

            <Tooltip title="Actualizar consulta">
              <span>
                <IconButton
                  onClick={onRefresh}
                  disabled={loading}
                  color="primary"
                  aria-label="Actualizar consulta"
                  sx={{
                    border: `1px solid ${brandColors.borderSubtle}`,
                    bgcolor: '#FFFFFF',
                    '&:hover': { bgcolor: brandColors.skyBlueSoft },
                  }}
                >
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
