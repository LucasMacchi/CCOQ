# CCOQ — Consulta de Centros de Costo (Soluciones & Servicios)

Aplicacion web de una sola pagina para consultar centros de costo (`CCO`) almacenados en PostgreSQL, construida con **NestJS**, **TypeScript**, **TypeORM** y **React + Material UI**.

## Caracteristicas principales

- **Consulta web en una sola pagina** con filtros combinables:
  - Busqueda general (`codigo`, `des`, `cliente`, `empresa`).
  - Filtros especificos por `codigo`, `des` (nombre/descripcion), `cliente` (con autocompletado) y `empresa` (desde `glpi_sexp_empresa_1`).
  - Ordenamiento por columnas y paginacion desde servidor.
  - Vista de detalle por CCO y copia rapida de codigo.
- **Paleta institucional** basada en el logo de **Soluciones & Servicios** (`#2CB1FF` y `#646464`).
- **Compatible con PostgreSQL local y Railway** mediante `.env` (`DATABASE_URL` o variables individuales `DB_*`).
- **Seguridad en Git**: `.env` y archivos `.env.*` estan excluidos en `.gitignore`.
- **Arquitectura preparada para expansion**: el backend (`CcoService`, `CreateCcoDto`, `UpdateCcoDto`) y el frontend (`types/cco.ts`, `services/ccoApi.ts`) ya contemplan los modelos para agregar alta y edicion de CCO mas adelante.

## Tablas utilizadas

- `glpi_sexp_contrataciones_cco`: `cco_id`, `codigo`, `des`, `cliente`, `empresa_id`
- `glpi_sexp_empresa_1`: `empresa_id`, `nombre`

> La configuracion de TypeORM mantiene `synchronize: false` para no modificar la estructura de las tablas existentes.

## Configuracion de entorno

1. Copia `.env.example` a `.env` (ya hay un `.env` inicial ignorado por git):
   - **Local**: completa `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` y deja `DB_SSL=false`.
   - **Railway**: configura `DATABASE_URL` con la URL de PostgreSQL de Railway y ajusta `DB_SSL=true` si usas conexion publica (en red interna `*.railway.internal` suele funcionar `DB_SSL=false`).

## Comandos

```bash
# Instalar dependencias de backend y frontend
npm run install:all

# Desarrollo (API NestJS en :3000 + Vite en :5173 con proxy /api)
npm run dev

# Build de produccion (compila frontend en client/dist y backend en dist)
npm run build

# Ejecutar en produccion (sirve API + Web desde el puerto PORT)
npm run start:prod

# Tests unitarios
npm test
```

## Despliegue en Railway

El archivo `railway.json` ya define el build (`npm install && npm --prefix client install && npm run build`), el comando de arranque (`npm run start:prod`) y el healthcheck (`/api/health`). Solo debes cargar las variables de entorno en el panel de Railway (`DATABASE_URL`, `DB_SSL`, etc.).
