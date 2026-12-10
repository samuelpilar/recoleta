# Rewind 2026 · EV Recoleta

Sitio estático (un solo `index.html`) publicado en Vercel.

## Publicar
1. En vercel.com → **Add New… → Project** → importar `samuelpilar/recoleta`.
2. Framework preset: **Other**. Sin build command. Output directory: raíz (`.`).
3. Deploy. Cada push a la rama de producción vuelve a publicar automáticamente.

## Nota sobre los muros participativos
Las expectativas y normas se guardan en `localStorage` del navegador: cada visitante ve solo lo que escribió en su propio dispositivo. Para un muro compartido en vivo hace falta un backend (p. ej. Supabase o Vercel KV).
