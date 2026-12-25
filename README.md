# 🧱 Mis Figuritas

Catálogo web personal de mi colección de figuritas y minifiguras, con diseño **neobrutalista** + fondo de **ladrillos LEGO**. Hecho con HTML, CSS y JavaScript puro (sin frameworks).

## ✨ Funciones

- **Buscar** (insensible a acentos, busca también en la descripción) con resaltado.
- **Filtrar** por categoría y **ordenar** (A→Z, Z→A, por categoría).
- **Agrupar** por categoría o ver todo en cuadrícula.
- **Favoritas** persistentes (⭐ con animación de estrellas) y filtro de favoritas.
- **Estadísticas** de la colección (resumen + barras por categoría).
- **Detalle** en modal con navegación (‹ ›, teclas ←/→), fichas de datos y **enlace directo** para compartir una figurita.
- **Añadir / editar / eliminar** tus propias figuritas (se guardan en el navegador).
- **Exportar** la lista e **imprimir / guardar en PDF**.
- **Tema claro/oscuro**, **atajos de teclado** (pulsa `?`) y **PWA instalable + offline**.

## ▶️ Ver en local

Necesita servirse por HTTP (por el Service Worker y los módulos). Desde la carpeta del proyecto:

```bash
python -m http.server 8123
# abre http://127.0.0.1:8123
```

## 🚀 Desplegar en línea

Es un sitio **100% estático** (sin build). Opciones:

### Vercel
1. Sube la carpeta a un repositorio de GitHub.
2. En [vercel.com](https://vercel.com) → *Add New Project* → importa el repo.
3. Framework: **Other**. Build command: *(vacío)*. Output directory: `.` (la raíz).
4. *Deploy*. Queda en `https://<tu-proyecto>.vercel.app`.

### GitHub Pages
1. Sube la carpeta a un repositorio.
2. *Settings → Pages → Source: Deploy from a branch → `main` / root*.
3. Queda en `https://<usuario>.github.io/<repo>/`.

> Nota: si publicas en un **subdirectorio** (GitHub Pages con `/repo/`), todas las rutas ya son relativas, así que funciona sin cambios.

## 📁 Estructura

```
index.html
css/styles.css
js/data.js          ← datos de las figuritas y categorías
js/main.js          ← lógica
images/             ← fotos (centradas, sin blur)
images-originales/  ← respaldo de las fotos originales
icons/              ← iconos PWA
manifest.webmanifest
sw.js               ← service worker (offline)
_center.py          ← script que genera las imágenes centradas
```

## ✏️ Añadir figuritas desde el código

Edita `js/data.js` y agrega un objeto al arreglo `FIGURITAS`. También puedes añadirlas desde la propia página con el botón **➕ Añadir** (se guardan en tu navegador).
