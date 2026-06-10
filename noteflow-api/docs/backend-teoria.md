# Backend NoteFlow — teoría

## Patrón cliente-servidor

La app móvil **nunca** se conecta directamente a PostgreSQL. El flujo es:

```
App móvil  →  API REST (Next.js)  →  PostgreSQL (Neon)
  cliente        servidor / guardián      base de datos
```

La API valida datos (Zod), autentica al usuario (JWT) y ejecuta SQL parametrizado.

## API REST

Recursos expuestos como URLs. Métodos HTTP:

| Método | Operación        | Ejemplo                    |
|--------|------------------|----------------------------|
| GET    | Leer             | Listar notas del usuario   |
| POST   | Crear            | Nueva nota                 |
| PATCH  | Modificar parcial| Cambiar título             |
| DELETE | Eliminar         | Borrar nota (204 sin body) |

Códigos de estado habituales:

- **200** OK — lectura o actualización correcta
- **201** Created — recurso creado
- **204** No Content — borrado correcto
- **400** Bad Request — validación fallida
- **401** Unauthorized — token ausente o inválido
- **404** Not Found — recurso inexistente
- **500** Internal Server Error — mensaje genérico (sin filtrar errores de BD)

## Bases de datos relacionales

Datos en **tablas** (filas/columnas). Entidades del dominio:

- `users` — cuentas
- `notes` — notas, listas e ideas (`type`)
- `checklist_items` — tareas de una lista
- `note_tags` — etiquetas de ideas

### ACID

Transacciones **atómicas**: o se aplican todas las operaciones o ninguna. Evita, por ejemplo, crear una nota checklist sin sus items.

### Primary Key (UUID)

Identificador único. UUID permite generar IDs en el cliente antes de sincronizar (offline-first).

### Foreign Key + CASCADE

`checklist_items.note_id → notes.id` con `ON DELETE CASCADE`: al borrar una nota, sus items y tags se eliminan solos.

### DDL vs DML

- **DDL**: `CREATE`, `ALTER`, `DROP` — estructura
- **DML**: `SELECT`, `INSERT`, `UPDATE`, `DELETE` — datos

## Diagrama entidad-relación

```mermaid
erDiagram
  users ||--o{ notes : owns
  notes ||--o{ checklist_items : contains
  notes ||--o{ note_tags : tagged

  users {
    uuid id PK
    string email
    string password_hash
    timestamptz created_at
  }

  notes {
    uuid id PK
    uuid user_id FK
    string title
    text content
    string type
    string color
    timestamptz created_at
    timestamptz updated_at
  }

  checklist_items {
    uuid id PK
    uuid note_id FK
    string text
    boolean is_completed
  }

  note_tags {
    uuid id PK
    uuid note_id FK
    string tag
  }
```

## JOINs

### INNER JOIN

Solo filas con coincidencia en **ambas** tablas. Ejemplo: listar notas que tienen al menos un checklist item.

### LEFT JOIN

Todas las filas de la tabla izquierda (`notes`) y las coincidentes de la derecha; si no hay match, columnas derechas son NULL. Se usa para cargar notas **con o sin** items/tags:

```sql
SELECT n.*, json_agg(ci.*) FILTER (WHERE ci.id IS NOT NULL) AS items
FROM notes n
LEFT JOIN checklist_items ci ON n.id = ci.note_id
GROUP BY n.id;
```

Ver consulta completa en `sql/queries.sql`.
