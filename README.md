# Catálogo UTP - Laboratorio de Mercadotecnia

Recreación completa y mejorada del catálogo web del **Laboratorio de Mercadotecnia de la Universidad Tecnológica de Parral (UTP)**.

Es un sitio web **100% estático** (HTML5 + CSS3 + JavaScript puro), sin dependencias de servidores pagos ni cuentas externas caducadas, listo para desplegarse gratis en **Netlify**, **GitHub Pages**, **Cloudflare Pages** o **Vercel**.

---

## ✨ Funcionalidades incluidas (y mejoras respecto al sitio abandonado)

1. **Catálogo Principal (`index.html`)**:
   - Barra de navegación fija con modo **Claro / Oscuro** persistente (`localStorage` y detección del sistema) y menú móvil.
   - Slider principal de 7 diapositivas con auto-avance, efecto zoom suave e indicadores interactivos.
   - Guía paso a paso del proceso de pedido y avisos importantes.
   - 4 tarjetas de producto: **Lona** (con video MP4), **Taza**, **Playera** y **Gorra** (con carruseles fotográficos individuales).
   - **Asistente Virtual / Chatbot UTP**: botón flotante con preguntas frecuentes interactivas, animación de escritura y enlace directo para pedidos.
   - **Visores 3D Interactivos propios (`ar-viewer-3d.js`)**: en el sitio original los botones *"Ver en 3D"* de Taza y Playera dependían de una cuenta externa de Onirix que ya caducó (Error `404`). Ahora integran un visor **WebGL / Three.js 360° propio** que nunca caduca, permite rotar/hacer zoom, cambiar tamaño de taza (11 oz / 15 oz) y probar colores de playera.
   - **Logotipos institucionales locales (`img/logos/`)**: en el sitio original varios logos estaban rotos por enlazar a rutas antiguas de `utparral.edu.mx`. Ahora todos los recursos están integrados y optimizados localmente.
2. **Generadores Oficiales de Notas de Cobro en PDF (`jsPDF`)**:
   - `nota_lonas.html`: cálculo por metro cuadrado (`$80.00 MXN/m²`, ancho máx. `1.50 m`), validación completa y descarga de PDF foliado.
   - `nota_tazas.html`: selección de taza de `11 oz ($70.00)` o `15 oz ($90.00)` por cantidad y descarga de PDF foliado.
   - `nota_playeras.html`: captura dinámica de múltiples tallas (`XS` a `XXL`, `$150.00 c/u`), resumen agrupado por talla y PDF multipágina si se requiere.
   - `nota_gorras.html`: captura dinámica de múltiples colores (`Amarilla`, `Blanca`, `Rosa`, `Azul`, `Verde`, `Negra`, `Roja`, `Gris`, `$120.00 c/u`), resumen agrupado y PDF foliado.

---

## ⚙️ Configuración rápida (`config.js`)

Si crean un **nuevo Google Form institucional** (para que los diseños y comprobantes lleguen a una cuenta oficial del área y no a la cuenta personal anterior) o desean ajustar precios, solo editen **`config.js`**:

```js
window.UTP_CONFIG = {
  ORDER_FORM_URL: "https://forms.gle/TU_NUEVO_FORMULARIO",
  PRECIOS: {
    LONA_M2: 80.00,
    TAZA_11OZ: 70.00,
    TAZA_15OZ: 90.00,
    PLAYERA: 150.00,
    GORRA: 120.00
  }
};
```

---

## 🚀 Cómo publicarlo gratis

### Opción A: Netlify (Arrastrar carpeta - 30 segundos)
1. Inicia sesión en [app.netlify.com](https://app.netlify.com/) con la cuenta institucional.
2. Ve a **Sites** → **Add new site** → **Deploy manually**.
3. Arrastra la carpeta `lonas` directamente al recuadro de Netlify. ¡Listo!

### Opción B: Netlify conectado a GitHub (Actualización automática)
1. Sube esta carpeta a un repositorio en GitHub.
2. En Netlify elige **Add new site** → **Import an existing project** → **GitHub**.
3. Selecciona el repositorio. Netlify detectará automáticamente `netlify.toml` (`publish = "."`, sin comando de build) y publicará la web. Cada cambio que subas a GitHub actualizará el sitio automáticamente.

### Opción C: GitHub Pages (100% gratis desde GitHub)
1. Sube el proyecto a un repositorio en GitHub (rama `main`).
2. Ve a **Settings** → **Pages** → en *Build and deployment (Source)* elige **GitHub Actions**.
3. El flujo incluido en `.github/workflows/deploy-pages.yml` publicará el sitio automáticamente.

### Opción D: Cloudflare Pages o Vercel
- **Cloudflare Pages**: conecta el repositorio de GitHub sin comando de build y directorio de salida `/`. El archivo `_redirects` ya está configurado.
- **Vercel**: importa el repositorio; `vercel.json` ya está configurado.
