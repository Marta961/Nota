/**
 * Comprueba que el build se ejecuta en la raíz de NoteFlow (no en otra carpeta del monorepo).
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const cwd = process.cwd()

const requiredPaths = [
  'package.json',
  'vercel.json',
  'app.json',
  'app/_layout.tsx',
  'utils/format.ts',
  'store/notesStore.ts',
]

for (const rel of requiredPaths) {
  if (!existsSync(join(cwd, rel))) {
    console.error(`\n[vercel] No se encuentra: ${rel}`)
    console.error(`[vercel] Directorio del build: ${cwd}`)
    console.error(
      '[vercel] En Vercel → Settings → General → Root Directory debe estar VACÍO (repo NoteFlow, no bootcamp-project/server).',
    )
    console.error('[vercel] El proyecto de GitHub debe ser: Marta961/NoteFlow\n')
    process.exit(1)
  }
}

const pkg = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'))
if (!pkg.scripts?.build) {
  console.error('[vercel] package.json no define el script "build".')
  process.exit(1)
}

console.log('[vercel] Estructura del proyecto OK')
