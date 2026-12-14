// ============================================================================
// CONFIGURACIÓN CENTRAL DEL CATÁLOGO UTP - LABORATORIO DE MERCADOTECNIA
// ============================================================================
// Si crean un nuevo Google Form institucional para recibir diseños y
// comprobantes de pago, solo actualicen la liga en ORDER_FORM_URL:

window.UTP_CONFIG = {
  // Liga del formulario para "2. Hacer pedido" (subir diseño + comprobante)
  ORDER_FORM_URL: "https://forms.gle/ogJqwBavQus3jLbL6",

  // Precios oficiales en MXN (usados en las notas de cobro PDF)
  PRECIOS: {
    LONA_M2: 80.00,
    TAZA_11OZ: 70.00,
    TAZA_15OZ: 90.00,
    PLAYERA: 150.00,
    GORRA: 120.00
  },

  // Visores 3D: por defecto usa el visor 3D interactivo integrado (sin depender
  // de cuentas externas de Onirix). Si algún día desean usar una URL externa,
  // pueden colocarla aquí (ej. "https://player.onirix.com/exp/...").
  CUSTOM_AR_URL_PLAYERAS: "",
  CUSTOM_AR_URL_TAZAS: ""
};

// Sincroniza automáticamente todos los enlaces de pedido con ORDER_FORM_URL
document.addEventListener("DOMContentLoaded", () => {
  if (!window.UTP_CONFIG || !window.UTP_CONFIG.ORDER_FORM_URL) return;
  document.querySelectorAll('a[data-order-link], a.contact-button').forEach((link) => {
    link.href = window.UTP_CONFIG.ORDER_FORM_URL;
  });
});
