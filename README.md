# Inventario Hospitalario

Aplicación web para que el personal de enfermería registre rápidamente los insumos faltantes por turno, sin depender de una hoja de papel.

> **Estado:** proyecto académico/funcional. Antes de usarlo con datos reales, revisa la sección [Seguridad](#seguridad).

## Descripción

El jefe de enfermería recorre el servicio y anota las necesidades de cada turno. Esta aplicación reemplaza esa hoja suelta por un formulario accesible desde el celular y una tabla ordenada de insumos faltantes.

### Funcionalidades actuales

- Crear, consultar, actualizar y eliminar insumos.
- Validación de datos en cliente y servidor.
- Índice de nombre preparado para búsquedas.
- Exportación de la lista a PDF.
- Manejo de errores con mensajes claros y opción de reintentar.
- Health check para monitoreo del backend.
- Rate limiting y API key opcional.

## Tecnologías

| Capa                | Tecnologías                                                     |
| ------------------- | --------------------------------------------------------------- |
| Frontend            | React 18, Next.js 15 (Pages Router), Axios, CSS Modules, Sonner |
| Backend             | Node.js, Express 4, CORS, Helmet, Morgan, express-rate-limit    |
| Base de datos       | PostgreSQL                                                      |
| PDF                 | jsPDF + jspdf-autotable (carga diferida)                        |
| Despliegue sugerido | Vercel (frontend), Render (backend + base de datos)             |

## Estructura

```text
.
├── backend/          API Express
│   ├── controllers/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   ├── tests/
│   └── utils/
├── public/           Recursos estáticos
└── src/
    ├── components/   Átomos, moléculas, organismos y plantillas
    ├── lib/          Cliente Axios
    ├── pages/        Rutas de Next.js
    ├── styles/       CSS Modules
    └── utils/        Validaciones compartidas del frontend
```

## Puesta en marcha local

### Requisitos

- Node.js 20 o superior (`nvm use` si tienes `.nvmrc`).
- PostgreSQL local o una URL externa accesible.

### 1. Instalar dependencias

```bash
npm install
npm --prefix backend install
```

### 2. Configurar variables de entorno

Copia los archivos de ejemplo:

```bash
cp .env.example .env.local
cp backend/.env.example backend/.env
```

Edita `backend/.env`:

```env
NODE_ENV=development
PORT=5001
DATABASE_URL=postgresql://usuario:password@localhost:5432/inventario_hospitalario
DB_SSL=false
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

> Si usas la base de datos de Render desde tu equipo, necesitas la **External Database URL**, no la interna. La URL interna solo resuelve dentro de Render.

Edita `.env.local` si el backend no está en el puerto 5001:

```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```

### 3. Ejecutar

```bash
npm run dev:all
```

O por separado:

```bash
npm run dev        # Next.js en http://localhost:3000
npm run dev:api    # API en http://localhost:5001
```

La API crea la tabla `insumos` automáticamente al arrancar. También añade restricciones, un índice y un trigger para `updated_at`.

## Scripts

| Comando                     | Descripción                       |
| --------------------------- | --------------------------------- |
| `npm run dev`               | Frontend en desarrollo            |
| `npm run dev:api`           | Backend en desarrollo con nodemon |
| `npm run dev:all`           | Frontend + backend a la vez       |
| `npm run build`             | Build de producción de Next.js    |
| `npm run start`             | Servir el build de Next.js        |
| `npm run lint`              | ESLint                            |
| `npm run format`            | Prettier                          |
| `npm run format:check`      | Verificar formato sin escribir    |
| `npm --prefix backend test` | Tests del backend con `node:test` |

## API

Base local: `http://localhost:5001`

| Método   | Ruta                           | Descripción                                      |
| -------- | ------------------------------ | ------------------------------------------------ |
| `GET`    | `/health`                      | Estado del proceso y de la base de datos         |
| `GET`    | `/insumos?limit=1000&offset=0` | Lista insumos. `X-Total-Count` contiene el total |
| `GET`    | `/insumos/:id`                 | Obtiene un insumo                                |
| `POST`   | `/insumos`                     | Crea un insumo                                   |
| `PUT`    | `/insumos/:id`                 | Actualiza un insumo                              |
| `DELETE` | `/insumos/:id`                 | Elimina un insumo                                |

### Cuerpo para crear/actualizar

```json
{
  "name": "Gasas estériles",
  "quantity": 10,
  "comments": "Turno de noche"
}
```

Reglas:

- `name`: obligatorio, entre 3 y 200 caracteres.
- `quantity`: entero mayor a 0 y menor o igual a 1 000 000.
- `comments`: opcional, máximo 1000 caracteres.

Códigos de respuesta: `200`, `201`, `400` (datos inválidos), `401` (API key), `404` (no encontrado), `429` (rate limit) y `500`/`503`.

### API key opcional

Si defines `API_KEY` en el backend, todas las rutas de `/insumos` exigen la cabecera `x-api-key`. El frontend la envía si defines `NEXT_PUBLIC_API_KEY`.

> `NEXT_PUBLIC_*` queda visible en el navegador. Esto **no es autenticación real de usuarios**; es solo una barrera adicional. Para producción se recomienda login con roles (enfermería/supervisión) y sesiones firmadas.

## Seguridad

### Acciones obligatorias antes de publicar

1. **Rotar la contraseña de PostgreSQL.** El archivo `backend/.env` estuvo versionado en un repositorio público.
2. Verificar que `backend/.env` ya no esté trackeado:
   ```bash
   git rm --cached backend/.env
   ```
3. Purgar el archivo del historial de Git (requiere reescribir historia y force push):
   ```bash
   git filter-repo --path backend/.env --invert-paths
   ```
   Haz una copia de seguridad del repositorio antes.
4. Activar _secret scanning_ y Dependabot en GitHub.
5. Definir `ALLOWED_ORIGINS` y, si aplica, `API_KEY` en el panel de Render.
6. Revisar los logs de la base de datos por accesos no autorizados.

### Notas

- No subas `.env`, `.env.local` ni archivos con credenciales.
- Usa `.env.example` como plantilla.
- El backend aplica rate limiting a `/insumos`.
- El frontend envía `x-api-key` solo si `NEXT_PUBLIC_API_KEY` está definida.
- CORS está limitado a los orígenes configurados.

## Despliegue

### Backend en Render

1. Configura las variables `DATABASE_URL`, `NODE_ENV=production`, `ALLOWED_ORIGINS` y, opcionalmente, `API_KEY`.
2. Usa `/health` como health check.
3. El servidor escucha inmediatamente y reintenta la conexión a la base de datos si falla, para evitar que el proceso quede sin responder.
4. En planes gratuitos puede haber _cold starts_; el frontend tiene timeout y reintento manual.

### Frontend en Vercel

Configura:

```env
NEXT_PUBLIC_API_URL=https://tu-backend.onrender.com
NEXT_PUBLIC_API_KEY=opcional
```

## Mejoras pendientes

- Añadir campos de turno, prioridad, estado, unidad y área.
- Autenticación real con roles y auditoría.
- Borrado lógico e historial de cambios.
- Búsqueda y filtros en la interfaz, paginación visual.
- Exportación CSV y vista de impresión.
- PWA con soporte offline.
- Tests de integración del API y E2E del flujo CRUD.
- Migraciones formales en lugar de DDL al arrancar.

## Licencia

Copyright (c) 2026 <Peinado Victor Hugo>. Todos los derechos reservados.

Este software es de uso privado y académico. No se permite la redistribución, modificación ni uso comercial sin autorización explícita del titular de los derechos de autor.

Si deseas publicar este proyecto como código abierto, reemplaza esta sección por una licencia explícita (por ejemplo, MIT, Apache 2.0 o GPL) y añade el archivo `LICENSE` en la raíz del repositorio.
