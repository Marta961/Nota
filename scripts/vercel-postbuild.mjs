/**
 * Valida el export y deja rewrites SPA en dist/ (Vercel usa dist como raíz).
 */
import { existsSync, readdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'

const distDir = join(process.cwd(), 'dist')
const indexPath = join(distDir, 'index.html')
const expoBundleDir = join(distDir, '_expo', 'static', 'js', 'web')

function hasWebBundle(dir) {
  if (!existsSync(dir)) return false
  try {
    return readdirSync(dir).some((name) => name.endsWith('.js'))
  } catch {
    return false
  }
}

if (!existsSync(indexPath)) {
  console.error('vercel-postbuild: falta dist/index.html — expo export no generó salida.')
  console.error('vercel-postbuild: revisa el log de Metro justo antes de este paso.')
  process.exit(1)
}

if (!hasWebBundle(expoBundleDir)) {
  console.error('vercel-postbuild: no hay bundle .js en dist/_expo/static/js/web')
  process.exit(1)
}

// No generar dist/vercel.json: un rewrite "/(.*)" → index.html bloquea
// /_expo/static/.../*.js y deja la pantalla en blanco. Las rutas SPA van en vercel.json de la raíz.
const distVercelConfig = join(distDir, 'vercel.json')
if (existsSync(distVercelConfig)) {
  unlinkSync(distVercelConfig)
}

console.log('vercel-postbuild: dist listo (index.html + bundle JS; rewrites en vercel.json raíz)')
