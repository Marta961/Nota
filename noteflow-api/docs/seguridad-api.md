# Seguridad de la API NoteFlow

## SQL injection

Ocurre cuando la entrada del usuario se concatena en el SQL:

```javascript
// VULNERABLE
const title = req.body.title // "'; DROP TABLE notes;--"
const query = "SELECT * FROM notes WHERE title = '" + title + "'";
```

### Consultas parametrizadas

La estructura SQL y los valores van separados. PostgreSQL trata `$1`, `$2` como datos, nunca como código:

```javascript
// SEGURO
await query('SELECT * FROM notes WHERE title = $1', [req.body.title]);
```

NoteFlow usa `@neondatabase/serverless` con parámetros en todos los endpoints.

## Variables de entorno

El connection string de Neon contiene usuario, contraseña y host. **Nunca** debe:

- Committearse en Git (`.env.local` está en `.gitignore`)
- Enviarse al cliente móvil
- Aparecer en logs o respuestas de error

Plantilla pública: `.env.example` con claves vacías.

| Variable       | Uso                          |
|----------------|------------------------------|
| `DATABASE_URL` | Solo en el servidor Next.js  |
| `JWT_SECRET`   | Solo en el servidor          |

## JWT y Authorization

Tras login/register el cliente recibe un token. Las rutas de notas exigen:

```
Authorization: Bearer <token>
```

El servidor verifica la firma con `JWT_SECRET` y filtra datos por `user_id`. Sin token válido → **401**.

## Errores al cliente

Los handlers capturan excepciones de BD y responden `{ error: 'Error interno' }` con status 500. No se expone el mensaje real de PostgreSQL.

## App móvil

El token se guarda con **expo-secure-store** (Keychain / Keystore). En web de desarrollo se usa `localStorage` como fallback. AsyncStorage no cifra datos sensibles.
