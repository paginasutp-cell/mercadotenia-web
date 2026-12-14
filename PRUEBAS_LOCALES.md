# Guía de Montaje y Pruebas en Local — Catálogo UTP

Este documento explica cómo levantar un entorno local para probar el **Catálogo del Laboratorio de Mercadotecnia (UTP)**, sus visores 3D y los generadores de notas de cobro en PDF antes de publicar cambios en producción.

---

## ⚠️ ¿Por qué NO abrir los archivos HTML con doble clic (`file://`)?

Aunque el proyecto es **100% estático** (HTML5, CSS3 y JavaScript puro, sin base de datos ni compilación), abrir `index.html` directamente desde el explorador de archivos (`file:///...`) provocará fallos por políticas de seguridad (**CORS**) de los navegadores modernos:

1. **Visores 3D (`ar-viewer-3d.js`)**: Las texturas y logotipos cargados en WebGL (`Three.js`) usan `crossOrigin = "anonymous"` y serán bloqueados en `file://`.
2. **Notas de Cobro en PDF (`jsPDF`)**: Al incrustar los logotipos institucionales (`img/logos/UTP.png` y `img/logos/LOBO.png`) en el lienzo interno del PDF, el navegador puede bloquear la lectura de la imagen y generar el PDF sin logotipos.
3. **SDK de Facebook**: El widget social requiere ejecutarse bajo `http://` o `https://`.

Por ello, **siempre debes montar un servidor HTTP local** (`http://localhost`).

---

## 📋 Requisitos Previos

- **Navegador web actualizado** con soporte WebGL habilitado (Google Chrome, Microsoft Edge, Firefox o Safari).
- **Conexión a Internet activa**: necesaria para cargar las librerías externas servidas por CDN (`Bootstrap 5.3`, `Font Awesome 6.4`, `Animate.css`, `AOS`, `jsPDF 2.5` y `Three.js r128`).
- **Una sola** de las siguientes herramientas para servir archivos estáticos:
  - Visual Studio Code (con la extensión *Live Server*), **o**
  - Python 3 instalado, **o**
  - Node.js (`npx`) instalado.

---

## 🚀 Opciones para Levantar el Servidor Local

Abre tu terminal (**PowerShell** o **CMD**) dentro de la carpeta del proyecto:

```powershell
cd C:\Users\SISTEMAS\Desktop\lonas
```

Elige **cualquiera** de los siguientes métodos:

### Opción 1: Visual Studio Code + Live Server (Recomendada para edición)
Ideal si estás modificando estilos, textos o precios y quieres que el navegador se recargue automáticamente al guardar:
1. Abre la carpeta `lonas` en **VS Code**.
2. Instala la extensión **Live Server** (de *Ritwick Dey*).
3. Haz clic derecho sobre `index.html` y selecciona **"Open with Live Server"** (o haz clic en el botón **Go Live** en la barra inferior).
4. Se abrirá automáticamente `http://127.0.0.1:5500/index.html`.

### Opción 2: Con Python (Rápido y sin instalar paquetes)
Si tienes Python instalado en Windows, ejecuta en PowerShell:

```powershell
python -m http.server 8080
```

Luego abre en tu navegador:  
👉 **[http://localhost:8080](http://localhost:8080)**

### Opción 3: Con Node.js (`npx serve`)
Si tienes Node.js instalado, puedes levantar un servidor estático que además soporta URLs limpias (por ejemplo `/nota_lonas` sin `.html`):

```powershell
npx serve -l 8080
```

Luego abre en tu navegador:  
👉 **[http://localhost:8080](http://localhost:8080)**

### Opción 4: Simular el entorno exacto de Netlify (`netlify.toml` y `_redirects`)
Si deseas probar exactamente las redirecciones y encabezados configurados en `netlify.toml` y `_redirects`:

```powershell
npx netlify-cli dev --port 8888
```

Luego abre en tu navegador:  
👉 **[http://localhost:8888](http://localhost:8888)**

> **Para detener cualquiera de los servidores en terminal:** presiona `Ctrl + C`.

---

## 📱 Cómo Probar desde un Celular en la Misma Red Wi-Fi

Para validar el diseño responsivo, el menú hamburguesa y los gestos táctiles del visor 3D en un teléfono real:

1. Asegúrate de que tu PC y tu celular estén conectados a la **misma red Wi-Fi**.
2. En PowerShell, obtén la dirección IPv4 local de tu PC:
   ```powershell
   ipconfig
   ```
   *(Busca `Dirección IPv4`, por ejemplo: `192.168.1.75`)*.
3. Levanta el servidor escuchando en toda la red local (por ejemplo, con Python):
   ```powershell
   python -m http.server 8080 --bind 0.0.0.0
   ```
4. En el navegador de tu celular ingresa a:  
   `http://192.168.1.75:8080` *(reemplazando por tu IP local)*.

*(Nota: Si no carga en el celular, permite el acceso a Python/Node en la ventana emergente del Firewall de Windows para redes privadas).*

---

## ⚙️ Configuración de Datos de Prueba (`config.js`)

El archivo `config.js` centraliza los precios y el enlace del formulario de pedidos:

```javascript
window.UTP_CONFIG = {
  ORDER_FORM_URL: "https://forms.gle/ogJqwBavQus3jLbL6",
  PRECIOS: {
    LONA_M2: 80.00,
    TAZA_11OZ: 70.00,
    TAZA_15OZ: 90.00,
    PLAYERA: 150.00,
    GORRA: 120.00
  },
  CUSTOM_AR_URL_PLAYERAS: "",
  CUSTOM_AR_URL_TAZAS: ""
};
```

- **Pruebas de precios**: Puedes cambiar cualquier monto en `PRECIOS`, guardar el archivo y recargar la página de notas (`Ctrl + F5`) para verificar que el cálculo y el PDF reflejen la nueva tarifa.
- **Pruebas de formulario**: Si estás probando el flujo de envío sin ensuciar el Google Form oficial, reemplaza temporalmente `ORDER_FORM_URL` por un formulario de prueba (recuerda restaurar la URL institucional antes de publicar).

---

## ✅ Checklist de Pruebas Funcionales en Local

Antes de desplegar cambios, recorre esta lista de verificación:

### 1. Catálogo Principal (`index.html`)
- [ ] **Modo Claro / Oscuro**: Alternar el botón `☀️ / 🌙` en la barra superior y recargar la página para comprobar que recuerda la preferencia (`localStorage`).
- [ ] **Slider Principal y Carruseles**: Comprobar el auto-avance y las flechas manuales en el banner superior y en las tarjetas de Taza, Playera y Gorra.
- [ ] **Video de Lona**: Verificar que `video/Lona.mp4` se reproduzca automáticamente en bucle y sin errores.
- [ ] **Chatbot / Asistente UTP**: Abrir el botón flotante inferior derecho, seleccionar preguntas frecuentes y probar el botón de contacto/pedido.
- [ ] **Enlaces de Pedido**: Confirmar que todos los botones **"2. Hacer pedido"** abran la URL definida en `config.js`.

### 2. Visores 3D Interactivos (`Taza` y `Playera`)
- [ ] Hacer clic en **"Ver en 3D"** en la tarjeta de **Taza**:
  - Rotar y hacer zoom con el mouse o pantalla táctil.
  - Alternar entre tamaños **11 oz** y **15 oz** y verificar que el logotipo UTP se vea nítido.
- [ ] Hacer clic en **"Ver en 3D"** en la tarjeta de **Playera**:
  - Probar el cambio de colores en la barra inferior y la rotación 360°.
- [ ] Abrir las herramientas de desarrollador (`F12` → pestaña **Console**) y verificar que no existan errores de WebGL ni de CORS.

### 3. Generadores de Notas de Cobro en PDF
Probar cada uno de los 4 módulos:
- `http://localhost:8080/nota_lonas.html`
- `http://localhost:8080/nota_tazas.html`
- `http://localhost:8080/nota_playeras.html`
- `http://localhost:8080/nota_gorras.html`

En cada módulo verificar:
- [ ] **Validaciones de formulario**: Intentar descargar sin llenar campos, ingresando un teléfono menor a 10 dígitos o (en lonas) un ancho mayor a `1.50 m` para comprobar que se muestren las alertas de validación.
- [ ] **Campos dinámicos por solicitante**: Alternar entre **Alumno** (Modalidad, Cuatrimestre, Carrera), **Personal** (Área / Otros) y **Externo**.
- [ ] **Cálculo exacto**: Verificar que el subtotal y total coincidan con `config.js` (incluyendo múltiples tallas en playeras y múltiples colores en gorras).
- [ ] **Descarga e inspección del PDF**:
  - Comprobar que se descargue el archivo con folio único (`UTP-AAMMDD-HHMMSS-mmm`).
  - Abrir el PDF y confirmar que aparezcan el encabezado verde institucional, los logotipos **UTP** y **Lobo** en la esquina superior derecha, el desglose completo, el total a pagar y las líneas de firma.

---

## 🛠️ Solución de Problemas Comunes

| Problema | Causa probable | Solución |
| :--- | :--- | :--- |
| El PDF se descarga **sin logotipos** o el visor 3D se ve sin textura. | Se abrió el archivo con doble clic (`file:///...`). | Abre el sitio mediante un servidor local (`http://localhost:8080`). |
| No se ven íconos, estilos de Bootstrap o no genera el PDF (`jspdf is undefined`). | Sin conexión a Internet o bloqueo de CDN. | Verifica tu conexión a Internet o desactiva bloqueadores de scripts para `localhost`. |
| Modifiqué `config.js` o `styles.css` y no veo los cambios. | Caché del navegador. | Fuerza la recarga sin caché presionando **`Ctrl + F5`** (o `Ctrl + Shift + R`). |
| Error `Address already in use` al iniciar el servidor en terminal. | El puerto `8080` ya está ocupado por otro programa. | Usa otro puerto libre, por ejemplo: `python -m http.server 8090`. |
