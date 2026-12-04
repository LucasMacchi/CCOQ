import { IAuthSession } from '../types/cco';

const AUTH_SESSION_STORAGE_KEY = 'ccoq_edit_auth_session';

/**
 * Lee la sesión temporal de edición desde sessionStorage y la descarta si ya expiró.
 */
export function loadAuthSession(): IAuthSession | null {
  try {
    const raw = window.sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<IAuthSession>;
    if (
      !parsed.token ||
      !parsed.expiresAt ||
      !parsed.user ||
      typeof parsed.user.user_id !== 'number'
    ) {
      clearAuthSession();
      return null;
    }

    const expiresAtMs = new Date(parsed.expiresAt).getTime();
    if (!Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now()) {
      clearAuthSession();
      return null;
    }

    return parsed as IAuthSession;
  } catch {
    return null;
  }
}

/**
 * Guarda la sesión temporal de edición en sessionStorage para la pestaña actual.
 */
export function saveAuthSession(session: IAuthSession): void {
  try {
    window.sessionStorage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify(session),
    );
  } catch {
    // Ignorar errores de almacenamiento si el navegador restringe sessionStorage
  }
}

/**
 * Elimina la sesión temporal de edición de sessionStorage.
 */
export function clearAuthSession(): void {
  try {
    window.sessionStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
  } catch {
    // Ignorar errores de almacenamiento si el navegador restringe sessionStorage
  }
}
