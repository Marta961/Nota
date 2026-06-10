# NoteFlow API

Backend REST de NoteFlow: Next.js App Router, PostgreSQL (Neon) y autenticación JWT.

## Requisitos

- Node.js 20+
- Proyecto [Neon](https://neon.tech) con base de datos `noteflow-db`

## Setup

1. Instalar dependencias:

```bash
cd noteflow-api
npm install
```

2. Copiar variables de entorno:

```bash
cp .env.example .env.local
```

3. Rellenar `.env.local`:

```
DATABASE_URL=postgresql://...@neon.tech/noteflow-db?sslmode=require
JWT_SECRET=una-clave-secreta-larga-y-aleatoria
```

4. Ejecutar `sql/schema.sql` en la consola SQL de Neon.

5. Arrancar en desarrollo:

```bash
npm run dev
```

La API queda en `http://localhost:3000/api`.

## Variables de entorno

| Variable       | Descripción                          |
|----------------|--------------------------------------|
| `DATABASE_URL` | Connection string de Neon PostgreSQL |
| `JWT_SECRET`   | Clave para firmar tokens JWT         |

## Endpoints

Todas las rutas de notas requieren `Authorization: Bearer <token>`.

### Auth

| Método | Ruta                 | Body                              | Respuesta        |
|--------|----------------------|-----------------------------------|------------------|
| POST   | `/api/auth/register` | `{ email, password }`             | 201 `{ token, user }` |
| POST   | `/api/auth/login`    | `{ email, password }`             | 200 `{ token, user }` |

### Notas

| Método | Ruta            | Body / notas                                      | Respuesta   |
|--------|-----------------|---------------------------------------------------|-------------|
| GET    | `/api/notes`    | —                                                 | 200 array con `items` y `tags` |
| POST   | `/api/notes`    | `{ title, type, content?, color?, id?, tags?, items? }` | 201 nota |
| GET    | `/api/notes/:id`| —                                                 | 200 nota    |
| PATCH  | `/api/notes/:id`| `{ title?, content?, color?, tags?, items? }`     | 200 nota    |
| DELETE | `/api/notes/:id`| —                                                 | 204         |

`type`: `'note' | 'checklist' | 'idea'`

### Checklist items

| Método | Ruta                              | Body                          | Respuesta |
|--------|-----------------------------------|-------------------------------|-----------|
| GET    | `/api/notes/:id/checklist-items`  | —                             | 200 array |
| POST   | `/api/notes/:id/checklist-items`  | `{ text, id?, is_completed? }`| 201 item  |
| PATCH  | `/api/checklist-items/:itemId`    | `{ text?, is_completed? }`    | 200 item  |
| DELETE | `/api/checklist-items/:itemId`    | —                             | 204       |

## Despliegue en Vercel

1. Conectar el repositorio y establecer **Root Directory** en `noteflow-api`.
2. Añadir `DATABASE_URL` y `JWT_SECRET` en Environment Variables.
3. Verificar `GET /api/notes` con token en la URL de producción.

## Documentación

- `docs/backend-teoria.md` — arquitectura, REST, SQL, JOINs
- `docs/seguridad-api.md` — SQL injection, variables de entorno, JWT
- `sql/schema.sql` — DDL
- `sql/queries.sql` — consultas con JOIN
