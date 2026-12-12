# Rewind 2026 · EV Recoleta

Presentación estática con 20 capítulos. Para conservar el diseño, mantené `styles/`, `img/` y `fonts/` junto a `index.html`. Las fuentes Montserrat y Caveat se sirven localmente con sus licencias en `fonts/`.

## Presentar

- Desde la raíz del proyecto, ejecutá `python3 -m http.server 8000 --bind 127.0.0.1` para probar el sitio con muros locales.
- Usá las flechas ← y → o los botones inferiores para recorrer los pasos. Con Mayús + flecha saltás de capítulo.
- Abrí el índice desde el contador de la esquina superior derecha. La tecla F activa o desactiva la pantalla completa en navegadores compatibles.
- Si el dispositivo tiene activada la reducción de movimiento, los trimestres se muestran en vertical y se omiten las animaciones.

## Publicar
1. En vercel.com → **Add New… → Project** → importar `samuelpilar/recoleta`.
2. Framework preset: **Other**. Sin build command. Output directory: raíz (`.`).
3. Deploy. Cada push a la rama de producción vuelve a publicar automáticamente.

## Muros compartidos (lo que escribe cada persona lo ven todos)
Los mensajes se guardan en una base Upstash Redis a través de `api/wall.js` y cada pantalla se actualiza sola cada ~4 segundos.

Configuración (una sola vez, en el proyecto de Vercel):
1. **Storage → Create Database → Upstash (Redis)** → plan gratuito → **Connect** al proyecto. Vercel agrega solas las variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`.
2. **Settings → Environment Variables** → agregar `ADMIN_PIN` con un número que solo sepa coordinación (permite vaciar muros y borrar cualquier mensaje).
3. **Deployments → Redeploy** para que tome las variables.

**Modo coordinación:** abrí la web con `#admin` al final del link (ej. `https://tu-sitio.vercel.app/#admin`), ingresá el PIN y vas a ver la ✕ en todos los mensajes para borrar el que quieras. Dura mientras esté abierta esa pestaña; el botón “Modo coordinación · salir” lo desactiva.

Reglas: cada persona puede borrar solo lo que escribió (desde su mismo dispositivo); “Vaciar” pide el PIN. Máximo 280 caracteres por mensaje y 300 mensajes por muro.

Si la base no está configurada o se abre el archivo localmente, los muros funcionan como antes: guardados solo en ese navegador.
