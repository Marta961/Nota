export default function Home() {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: 32, maxWidth: 640 }}>
      <h1>NoteFlow API</h1>
      <p>Backend REST con Next.js y PostgreSQL (Neon).</p>
      <ul>
        <li>POST /api/auth/register</li>
        <li>POST /api/auth/login</li>
        <li>GET /api/notes (requiere Bearer token)</li>
      </ul>
      <p>Consulta README.md para setup y documentación.</p>
    </main>
  )
}
