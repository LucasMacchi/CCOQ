import CloseIcon from '@mui/icons-material/Close';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import SaveIcon from '@mui/icons-material/Save';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import argentinaLocalidades from '../data/argentina-localidades.json';
import {
  ApiRequestError,
  loginForEdit,
  updateCcoDetails,
} from '../services/ccoApi';
import { brandColors } from '../theme';
import { IAuthSession, ICcoItem, IServicio } from '../types/cco';

const LOCALIDADES_BY_PROVINCIA = argentinaLocalidades as Record<string, string[]>;
const PROVINCIAS_ARGENTINA = Object.keys(LOCALIDADES_BY_PROVINCIA);

interface ICcoEditDialogProps {
  item: ICcoItem | null;
  serviciosCatalogo: IServicio[];
  authSession: IAuthSession | null;
  onAuthenticated: (session: IAuthSession) => void;
  onLogout: () => void;
  onClose: () => void;
  onSaved: (updated: ICcoItem) => void;
}

/**
 * Verifica si la sesión temporal de edición existe y no ha expirado.
 */
function hasActiveSession(session: IAuthSession | null): session is IAuthSession {
  if (!session) return false;
  const expiresAtMs = new Date(session.expiresAt).getTime();
  return Number.isFinite(expiresAtMs) && expiresAtMs > Date.now();
}

/**
 * Diálogo modal con autenticación previa integrada en el mismo cuadro:
 * primero exige iniciar sesión con un usuario activo y, una vez autenticado,
 * habilita la edición de completo, provincia y localidad del CCO.
 */
export function CcoEditDialog({
  item,
  serviciosCatalogo,
  authSession,
  onAuthenticated,
  onLogout,
  onClose,
  onSaved,
}: ICcoEditDialogProps) {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authenticating, setAuthenticating] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [completo, setCompleto] = useState<string>('');
  const [servicioId, setServicioId] = useState<number | null>(null);
  const [provincia, setProvincia] = useState<string | null>(null);
  const [localidad, setLocalidad] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const isDisabled = item ? !item.habilitado : false;
  const isAuthenticated = hasActiveSession(authSession);

  useEffect(() => {
    if (item) {
      setCompleto(item.completo ?? '');
      setServicioId(item.servicio_id ?? null);
      setProvincia(item.provincia ?? null);
      setLocalidad(item.localidad ?? null);
      setError(null);
      setSaving(false);
      setPassword('');
      setShowPassword(false);
      setAuthError(null);
      setAuthenticating(false);
    }
  }, [item]);

  const selectedServicioOption = useMemo(() => {
    if (servicioId === null) return null;
    return (
      serviciosCatalogo.find((serv) => serv.servicio_id === servicioId) ??
      (item && item.servicio_id === servicioId && item.servicio_nombre
        ? { servicio_id: servicioId, nombre: item.servicio_nombre }
        : { servicio_id: servicioId, nombre: `Servicio #${servicioId}` })
    );
  }, [servicioId, serviciosCatalogo, item]);

  const serviciosOptions = useMemo(() => {
    if (
      selectedServicioOption &&
      !serviciosCatalogo.some(
        (serv) => serv.servicio_id === selectedServicioOption.servicio_id,
      )
    ) {
      return [selectedServicioOption, ...serviciosCatalogo];
    }
    return serviciosCatalogo;
  }, [selectedServicioOption, serviciosCatalogo]);

  const provinciasOptions = useMemo(() => {
    if (provincia && !PROVINCIAS_ARGENTINA.includes(provincia)) {
      return [provincia, ...PROVINCIAS_ARGENTINA];
    }
    return PROVINCIAS_ARGENTINA;
  }, [provincia]);

  const localidadesOptions = useMemo(() => {
    const base = provincia ? (LOCALIDADES_BY_PROVINCIA[provincia] ?? []) : [];
    if (localidad && !base.includes(localidad)) {
      return [localidad, ...base];
    }
    return base;
  }, [provincia, localidad]);

  /** Actualiza la provincia seleccionada y limpia la localidad si ya no corresponde. */
  const handleProvinciaChange = (newProvincia: string | null) => {
    setProvincia(newProvincia);
    if (!newProvincia) {
      setLocalidad(null);
      return;
    }
    const validLocalidades = LOCALIDADES_BY_PROVINCIA[newProvincia] ?? [];
    if (localidad && !validLocalidades.includes(localidad)) {
      setLocalidad(null);
    }
  };

  /** Autentica al usuario antes de mostrar el formulario de edición en el mismo diálogo. */
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || authenticating || isDisabled) return;

    setAuthenticating(true);
    setAuthError(null);

    try {
      const session = await loginForEdit({
        email: email.trim(),
        password,
      });
      setPassword('');
      onAuthenticated(session);
    } catch (err) {
      setAuthError(
        (err as Error).message || 'No se pudo validar el usuario.',
      );
    } finally {
      setAuthenticating(false);
    }
  };

  /** Envía los cambios editados al servidor con el token vigente y maneja expiración de sesión. */
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || saving || isDisabled) return;

    if (!hasActiveSession(authSession)) {
      onLogout();
      setAuthError(
        'Tu sesion de edicion expiro. Volve a autenticarte para guardar los cambios.',
      );
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const updated = await updateCcoDetails(
        item.cco_id,
        {
          completo: completo.trim() ? completo.trim() : null,
          servicio_id: servicioId,
          provincia: provincia?.trim() ? provincia.trim() : null,
          localidad: localidad?.trim() ? localidad.trim() : null,
        },
        authSession.token,
      );
      onSaved(updated);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        onLogout();
        setAuthError(
          'Tu sesion de edicion expiro o no es valida. Volve a autenticarte para guardar los cambios.',
        );
        return;
      }
      setError(
        (err as Error).message || 'No se pudieron guardar los cambios.',
      );
    } finally {
      setSaving(false);
    }
  };

  /** Cierra la sesión actual de edición y vuelve al paso de autenticación en el mismo diálogo. */
  const handleSwitchUser = () => {
    setAuthError(null);
    setError(null);
    setPassword('');
    onLogout();
  };

  const isBusy = saving || authenticating;

  return (
    <Dialog
      open={Boolean(item)}
      onClose={isBusy ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="cco-edit-title"
    >
      {item && (
        <Box
          component="form"
          onSubmit={isAuthenticated ? handleEditSubmit : handleLoginSubmit}
        >
          <DialogTitle
            id="cco-edit-title"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              borderBottom: `1px solid ${brandColors.borderSubtle}`,
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Chip
                label={item.codigo}
                sx={{
                  bgcolor: brandColors.skyBlueSoft,
                  color: brandColors.skyBlueDark,
                  fontWeight: 700,
                  fontFamily: 'monospace',
                }}
              />
              <Typography variant="h6" component="span">
                {isAuthenticated
                  ? 'Editar informacion adicional'
                  : 'Autenticacion requerida'}
              </Typography>
            </Stack>
            <IconButton
              onClick={onClose}
              disabled={isBusy}
              size="small"
              aria-label="Cerrar"
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent sx={{ py: 3 }}>
            <Stack spacing={2.5}>
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: 2,
                  bgcolor: '#F8FBFE',
                  border: `1px solid ${brandColors.borderSubtle}`,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Centro de costo (solo lectura)
                </Typography>
                <Typography variant="subtitle1" fontWeight={700}>
                  {item.des}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.cliente || 'Sin cliente'} —{' '}
                  {item.empresa_nombre || 'Sin empresa'}
                </Typography>
              </Box>

              {isDisabled && (
                <Alert severity="error" variant="outlined">
                  Este centro de costo esta deshabilitado y no se puede modificar.
                </Alert>
              )}

              {!isAuthenticated ? (
                <>
                  <Alert
                    severity="info"
                    icon={<LockOutlinedIcon fontSize="small" />}
                    variant="outlined"
                    sx={{ bgcolor: '#F5FAFF' }}
                  >
                    Inicia sesion con un usuario activo para habilitar el menu
                    de edicion de este centro de costo.
                  </Alert>

                  {authError && (
                    <Alert severity="error" variant="outlined">
                      {authError}
                    </Alert>
                  )}

                  <TextField
                    fullWidth
                    required
                    autoFocus
                    type="email"
                    label="Correo electronico"
                    placeholder="usuario@solucionesyservicios.com.ar"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={authenticating || isDisabled}
                  />

                  <TextField
                    fullWidth
                    required
                    type={showPassword ? 'text' : 'password'}
                    label="Contraseña"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={authenticating || isDisabled}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              size="small"
                              aria-label={
                                showPassword
                                  ? 'Ocultar contraseña'
                                  : 'Mostrar contraseña'
                              }
                              onClick={() => setShowPassword((prev) => !prev)}
                              edge="end"
                            >
                              {showPassword ? (
                                <VisibilityOffIcon fontSize="small" />
                              ) : (
                                <VisibilityIcon fontSize="small" />
                              )}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </>
              ) : (
                <>
                  <Box
                    sx={{
                      px: 1.5,
                      py: 1,
                      borderRadius: 1.5,
                      bgcolor: '#F1F8E9',
                      border: '1px solid #C5E1A5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <PersonOutlineIcon
                        fontSize="small"
                        sx={{ color: '#33691E' }}
                      />
                      <Typography variant="body2" fontWeight={600}>
                        {authSession.user.first_name}{' '}
                        {authSession.user.last_name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ({authSession.user.email})
                      </Typography>
                    </Stack>
                    <Button
                      size="small"
                      color="secondary"
                      startIcon={<LogoutIcon />}
                      onClick={handleSwitchUser}
                      disabled={saving}
                    >
                      Cambiar usuario
                    </Button>
                  </Box>

                  {error && (
                    <Alert severity="error" variant="outlined">
                      {error}
                    </Alert>
                  )}

                  <TextField
                    fullWidth
                    label="Nombre completo del servicio (completo)"
                    placeholder="Ej: Servicio integral de limpieza..."
                    value={completo}
                    onChange={(e) => setCompleto(e.target.value)}
                    disabled={isDisabled}
                    multiline
                    minRows={2}
                    maxRows={4}
                    helperText="Podes dejarlo vacio para limpiarlo."
                  />

                  <Autocomplete
                    options={serviciosOptions}
                    value={selectedServicioOption}
                    getOptionLabel={(option) => option.nombre}
                    isOptionEqualToValue={(a, b) =>
                      a.servicio_id === b.servicio_id
                    }
                    onChange={(_, value) =>
                      setServicioId(value ? value.servicio_id : null)
                    }
                    disabled={isDisabled}
                    noOptionsText="No hay servicios disponibles"
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Servicio"
                        placeholder="Seleccionar servicio..."
                        helperText="Podes asignar, cambiar o dejar sin servicio."
                      />
                    )}
                  />

                  <Autocomplete
                    options={provinciasOptions}
                    value={provincia}
                    onChange={(_, value) => handleProvinciaChange(value)}
                    disabled={isDisabled}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Provincia (Argentina)"
                        placeholder="Seleccionar provincia..."
                      />
                    )}
                  />

                  <Autocomplete
                    options={localidadesOptions}
                    value={localidad}
                    onChange={(_, value) => setLocalidad(value)}
                    disabled={isDisabled || !provincia}
                    noOptionsText={
                      provincia
                        ? 'No se encontraron localidades'
                        : 'Selecciona una provincia primero'
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Localidad"
                        placeholder={
                          provincia
                            ? 'Buscar localidad...'
                            : 'Selecciona primero una provincia'
                        }
                        helperText={
                          provincia
                            ? `${(LOCALIDADES_BY_PROVINCIA[provincia] ?? []).length} localidades disponibles`
                            : 'Elegi una provincia para habilitar las localidades'
                        }
                      />
                    )}
                  />
                </>
              )}
            </Stack>
          </DialogContent>

          <DialogActions
            sx={{
              px: 3,
              py: 2,
              borderTop: `1px solid ${brandColors.borderSubtle}`,
            }}
          >
            <Button onClick={onClose} disabled={isBusy} color="secondary">
              Cancelar
            </Button>
            {!isAuthenticated ? (
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={authenticating || isDisabled}
                startIcon={
                  authenticating ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <LoginIcon />
                  )
                }
              >
                {authenticating ? 'Verificando...' : 'Ingresar y editar'}
              </Button>
            ) : (
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={saving || isDisabled}
                startIcon={
                  saving ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <SaveIcon />
                  )
                }
              >
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </Button>
            )}
          </DialogActions>
        </Box>
      )}
    </Dialog>
  );
}
