// === Menú responsive ===
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('active');
}

// === Navegación exacta a secciones compensando navbar fija y animación AOS ===
function getTrueDocumentTop(el) {
  let top = 0;
  let curr = el;
  while (curr) {
    top += curr.offsetTop || 0;
    curr = curr.offsetParent;
  }
  return top;
}

document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.querySelector('.navbar');
  const navLinks = document.getElementById('navLinks');

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();

      if (navLinks && navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
      }

      // Activar estado final de AOS para evitar desfase de 100px por translate3d
      target.classList.add('aos-animate');

      const navHeight = navbar ? navbar.offsetHeight : 76;
      const targetY = Math.max(0, getTrueDocumentTop(target) - navHeight - 12);

      window.scrollTo({
        top: targetY,
        behavior: 'smooth'
      });

      if (history.pushState) {
        history.pushState(null, '', hash);
      }
    });
  });
});

// === Carrusel minimalista de producto ===
let currentProductSlide = 0;
const productSlides = document.querySelectorAll('#carousel-tazas .product-slide');

// Muestra el slide de producto actual
function showProductSlide(index) {
  productSlides.forEach((slide, i) => {
    slide.classList.toggle('active', i === index);
  });
  currentProductSlide = index;
  renderProductIndicators();
}

// Avanza al siguiente slide de producto
function nextProductSlide() {
  let nextIndex = (currentProductSlide + 1) % productSlides.length;
  showProductSlide(nextIndex);
}

// Retrocede al slide anterior de producto
function prevProductSlide() {
  let prevIndex = (currentProductSlide - 1 + productSlides.length) % productSlides.length;
  showProductSlide(prevIndex);
}

// Indicadores del carrusel de producto
function renderProductIndicators() {
  const indicators = document.getElementById('productIndicators');
  if (!indicators) return;
  indicators.innerHTML = '';
  productSlides.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.classList.add('indicator');
    if (i === currentProductSlide) dot.classList.add('active');
    dot.onclick = () => showProductSlide(i);
    indicators.appendChild(dot);
  });
}

// Inicializa el carrusel de producto
showProductSlide(currentProductSlide);

// Carrusel minimalista de playeras
let currentPlayeraSlide = 0;
const playeraSlides = document.querySelectorAll('#carousel-playeras .product-slide');

function showPlayeraSlide(index) {
  playeraSlides.forEach((slide, i) => {
    slide.classList.toggle('active', i === index);
  });
  currentPlayeraSlide = index;
  renderPlayeraIndicators();
}

function nextProductSlide2() {
  let nextIndex = (currentPlayeraSlide + 1) % playeraSlides.length;
  showPlayeraSlide(nextIndex);
}

function prevProductSlide2() {
  let prevIndex = (currentPlayeraSlide - 1 + playeraSlides.length) % playeraSlides.length;
  showPlayeraSlide(prevIndex);
}

function renderPlayeraIndicators() {
  const indicators = document.getElementById('productIndicators2');
  if (!indicators) return;
  indicators.innerHTML = '';
  playeraSlides.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.classList.add('indicator');
    if (i === currentPlayeraSlide) dot.classList.add('active');
    dot.onclick = () => showPlayeraSlide(i);
    indicators.appendChild(dot);
  });
}

// Inicializa el carrusel de playeras
showPlayeraSlide(currentPlayeraSlide);

// Carrusel minimalista de gorras
let currentGorraSlide = 0;
const gorraSlides = document.querySelectorAll('#carousel-gorras .product-slide');

function showGorraSlide(index) {
  gorraSlides.forEach((slide, i) => {
    slide.classList.toggle('active', i === index);
  });
  currentGorraSlide = index;
  renderGorraIndicators();
}

function nextProductSlide3() {
  let nextIndex = (currentGorraSlide + 1) % gorraSlides.length;
  showGorraSlide(nextIndex);
}

function prevProductSlide3() {
  let prevIndex = (currentGorraSlide - 1 + gorraSlides.length) % gorraSlides.length;
  showGorraSlide(prevIndex);
}

function renderGorraIndicators() {
  const indicators = document.getElementById('productIndicators3');
  if (!indicators) return;
  indicators.innerHTML = '';
  gorraSlides.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.classList.add('indicator');
    if (i === currentGorraSlide) dot.classList.add('active');
    dot.onclick = () => showGorraSlide(i);
    indicators.appendChild(dot);
  });
}

// Inicializa el carrusel de gorras
showGorraSlide(currentGorraSlide);

// === Slider con zoom y puntos ===
document.addEventListener('DOMContentLoaded', () => {
  const sliderImagesContainer = document.querySelector('.slider-images');
  const sliderItems = document.querySelectorAll('.slider-item');
  const prevBtn = document.querySelector('.prev-btn');
  const nextBtn = document.querySelector('.next-btn');
  const sliderDots = document.querySelector('.slider-dots');

  let currentIndex = 0;
  const totalItems = sliderItems.length;
  let autoSlideInterval;
  const slideDuration = 4000; // 4 segundos

  // Crea los puntos dinámicamente
  for (let i = 0; i < totalItems; i++) {
    const dot = document.createElement('span');
    dot.classList.add('dot');
    dot.dataset.index = i;
    sliderDots.appendChild(dot);
  }

  const dots = document.querySelectorAll('.dot');

  // Función para actualizar la posición del slider y activar/desactivar el zoom
  function updateSlider() {
    const itemWidth = sliderItems[0].clientWidth;
    sliderImagesContainer.style.transform = `translateX(${-currentIndex * itemWidth}px)`;

    // Actualiza las clases para el zoom
    sliderItems.forEach((item, index) => {
      if (index === currentIndex) {
        item.classList.add('active'); // Añade la clase 'active' al item actual
      } else {
        item.classList.remove('active'); // Remueve la clase 'active' de los demás
      }
    });

    updateDots();
  }

  // Función para actualizar el punto activo
  function updateDots() {
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === currentIndex);
    });
  }

  // Va a la siguiente diapositiva
  function goToNextSlide() {
    currentIndex = (currentIndex + 1) % totalItems;
    updateSlider();
  }

  // Va a la diapositiva anterior
  function goToPrevSlide() {
    currentIndex = (currentIndex - 1 + totalItems) % totalItems;
    updateSlider();
  }

  // Inicia el auto-deslizamiento
  function startAutoSlide() {
    stopAutoSlide();
    autoSlideInterval = setInterval(goToNextSlide, slideDuration);
  }

  // Detiene el auto-deslizamiento
  function stopAutoSlide() {
    clearInterval(autoSlideInterval);
  }

  // Event Listeners para los botones de navegación
  nextBtn.addEventListener('click', () => {
    stopAutoSlide();
    goToNextSlide();
    startAutoSlide();
  });

  prevBtn.addEventListener('click', () => {
    stopAutoSlide();
    goToPrevSlide();
    startAutoSlide();
  });

  // Event Listeners para los clics en los puntos
  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      stopAutoSlide();
      currentIndex = parseInt(e.target.dataset.index);
      updateSlider();
      startAutoSlide();
    });
  });

  // Configuración inicial
  updateSlider(); // Llama a updateSlider para configurar el estado inicial y el zoom en la primera imagen
  startAutoSlide();

  // Pausa el auto-slide cuando el ratón está sobre el slider o controles
  sliderImagesContainer.addEventListener('mouseenter', stopAutoSlide);
  sliderImagesContainer.addEventListener('mouseleave', startAutoSlide);
  prevBtn.addEventListener('mouseenter', stopAutoSlide);
  prevBtn.addEventListener('mouseleave', startAutoSlide);
  nextBtn.addEventListener('mouseenter', stopAutoSlide);
  nextBtn.addEventListener('mouseleave', startAutoSlide);
  sliderDots.addEventListener('mouseenter', stopAutoSlide);
  sliderDots.addEventListener('mouseleave', startAutoSlide);

  // Ajusta la posición del slider cuando la ventana cambia de tamaño
  window.addEventListener('resize', () => {
    // Re-aplicar el zoom al redimensionar para asegurar que la imagen activa lo tiene
    updateSlider();
  });
});

// === Funcionalidad de cambio de tema ===
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.body.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const currentTheme = document.body.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  applyTheme(newTheme);
  localStorage.setItem('theme', newTheme);
  
  // Animar el botón de tema
  const themeButton = document.getElementById('themeToggle');
  themeButton.style.transform = 'scale(0.9)';
  setTimeout(() => {
    themeButton.style.transform = 'scale(1)';
  }, 150);
}

// Cargar tema guardado al iniciar la página
document.addEventListener('DOMContentLoaded', function() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
    localStorage.setItem('theme', 'dark');
  } else {
    applyTheme('light');
  }
});

// Escuchar cambios en la preferencia del sistema
if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
    if (!localStorage.getItem('theme')) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
}

// === FUNCIONALIDAD DEL CHATBOT ===

console.log('🚀 CHATBOT: Script cargado correctamente');

// Elementos del chatbot
const chatbotOverlay = document.getElementById('chatbot-overlay');
const chatbotContainer = document.getElementById('chatbot-container');
const chatbotButton = document.getElementById('chatbot-button');
const closeChatbot = document.getElementById('close-chatbot');
const chatbotBody = document.querySelector('.chatbot-body');

console.log('🔍 CHATBOT: Elementos encontrados:', {
  chatbotOverlay,
  chatbotContainer,
  chatbotButton,
  closeChatbot,
  chatbotBody
});

// Estado del chatbot
let chatbotOpen = false;
let chatbotInitialized = false;
let isBotResponding = false;

// Preguntas frecuentes específicas de UTP Laboratorio
const faqData = {
  productos: {
    icon: "fas fa-tshirt",
    pregunta: "¿Qué productos ofrecen?",
    respuesta: "Ofrecemos productos personalizados de alta calidad: lonas para eventos y publicidad, tazas personalizadas con diseños únicos, playeras con estampados personalizados, y gorras personalizadas. Todos pueden incluir tu diseño, logo, nombre o el diseño institucional de la UTP."
  },
  proceso: {
    icon: "fas fa-shopping-cart",
    pregunta: "¿Cómo puedo hacer un pedido?",
    respuesta: "Es muy fácil seguir estos 5 pasos: 1️⃣ Selecciona tu producto y genera la nota de cobro con tus datos, 2️⃣ Imprime y firma la nota, 3️⃣ Ve a caja de la universidad y paga el monto total, 4️⃣ Envía tu diseño/imagen junto con el comprobante de pago usando el botón 'Hacer pedido', 5️⃣ ¡Listo! Te avisaremos cuando esté listo para recoger."
  },
  pagos: {
    icon: "fas fa-credit-card",
    pregunta: "¿Qué métodos de pago aceptan?",
    respuesta: "Solo aceptamos pago en caja de la universidad con: 💰 Efectivo o 💳 Tarjeta de crédito/débito. Debes llevar tu nota de cobro firmada para realizar el pago. Una vez pagado, conserva tu comprobante para enviarlo junto con tu diseño."
  },
  importante: {
    icon: "fas fa-exclamation-triangle",
    pregunta: "¿Qué debo recordar al hacer mi pedido?",
    respuesta: "⚠️ IMPORTANTE: Sin comprobante de pago NO se procesa el pedido. La nota de cobro debe estar firmada. Guarda tu folio para seguimiento. Revisa que tus datos sean correctos antes de descargar la nota. Recuerda que tanto el comprobante como tu diseño son obligatorios."
  },
  diseños: {
    icon: "fas fa-palette",
    pregunta: "¿Pueden ayudarme con el diseño?",
    respuesta: "¡Claro! Puedes traer tu propio diseño o pedirnos uno personalizado. Nuestro equipo puede crear diseños únicos manteniendo la identidad visual de la UTP. También podemos adaptar tu diseño para que se vea perfecto en el producto que elijas."
  },
  tiempos: {
    icon: "fas fa-clock",
    pregunta: "¿Cuáles son los tiempos de entrega?",
    respuesta: "Una vez que recibamos tu comprobante de pago y diseño, los tiempos aproximados son: 📋 Lonas: 3-5 días hábiles, ☕ Tazas: 5-7 días hábiles, 👕 Playeras: 5-8 días hábiles, 🧢 Gorras: 7-10 días hábiles. Te notificaremos cuando tu pedido esté listo."
  },
  ubicacion: {
    icon: "fas fa-map-marker-alt",
    pregunta: "¿Dónde están ubicados?",
    respuesta: "Estamos en la Universidad Tecnológica de Parral, Laboratorio de Mercadotecnia. 📍 Av. Gral. Jesús Lozoya Solís Km 0.931, Col. Paseos del Almanceña, C.P. 33827, Parral, Chihuahua. La caja para realizar pagos también está en el campus universitario."
  }
};

// Función para abrir el chatbot
function openChatbot() {
  console.log('🚪 CHATBOT: openChatbot llamada');
  console.log('🔍 chatbotBody en openChatbot:', chatbotBody);
  
  chatbotOpen = true;
  chatbotOverlay.classList.add('active');
  chatbotContainer.classList.add('active');
  chatbotContainer.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  
  // Mostrar mensaje de bienvenida solo la primera vez que se abre
  if (!chatbotInitialized) {
    chatbotInitialized = true;
    setTimeout(() => {
      showWelcomeMessage();
    }, 300);
  }
  
  // Configurar indicadores de scroll
  setupScrollIndicators();
}

// Función para configurar indicadores de scroll
function setupScrollIndicators() {
  // Crear indicador de scroll si no existe
  let scrollIndicator = chatbotBody.querySelector('.scroll-indicator');
  if (!scrollIndicator) {
    scrollIndicator = document.createElement('div');
    scrollIndicator.classList.add('scroll-indicator');
    scrollIndicator.innerHTML = '<i class="fas fa-chevron-down"></i>';
    chatbotBody.appendChild(scrollIndicator);
  }
  
  // Agregar event listener para scroll
  chatbotBody.addEventListener('scroll', updateScrollIndicators);
  
  // Verificar scroll inicial
  setTimeout(() => {
    updateScrollIndicators();
  }, 500);
}

// Función para actualizar indicadores de scroll
function updateScrollIndicators() {
  const scrollIndicator = chatbotBody.querySelector('.scroll-indicator');
  if (!scrollIndicator) return;
  
  const isScrollable = chatbotBody.scrollHeight > chatbotBody.clientHeight;
  const isAtBottom = chatbotBody.scrollTop + chatbotBody.clientHeight >= chatbotBody.scrollHeight - 10;
  
  if (isScrollable && !isAtBottom) {
    scrollIndicator.classList.add('visible');
    chatbotBody.classList.add('has-more-content');
  } else {
    scrollIndicator.classList.remove('visible');
    chatbotBody.classList.remove('has-more-content');
  }
}

// Función para cerrar el chatbot
function closeChatbotFunc() {
  chatbotOpen = false;
  chatbotOverlay.classList.remove('active');
  chatbotContainer.classList.remove('active');
  document.body.style.overflow = 'auto';
  
  setTimeout(() => {
    if (!chatbotOpen) {
      chatbotContainer.classList.add('hidden');
    }
  }, 300);
}

// Función para mostrar el mensaje de bienvenida
function showWelcomeMessage() {
  console.log('🎉 CHATBOT: showWelcomeMessage iniciada');
  
  addMessage('bot', '¡Hola! 👋 Soy el asistente virtual del Laboratorio de Mercadotecnia de la UTP. Estoy aquí para ayudarte con información sobre nuestros productos y servicios.');
  
  setTimeout(() => {
    addMessage('bot', '¿En qué puedo ayudarte hoy? Selecciona cualquier pregunta:');
    
    // Mostrar opciones después del mensaje
    setTimeout(() => {
      showFAQOptions();
    }, 300);
  }, 500);
}

// Función para agregar mensajes al chat
function addMessage(sender, text, autoScroll = true) {
  if (!chatbotBody) {
    console.error('❌ chatbotBody es null, no se puede agregar mensaje');
    return null;
  }
  
  const messageDiv = document.createElement('div');
  messageDiv.classList.add('message', `${sender}-message`);
  messageDiv.textContent = text;
  chatbotBody.appendChild(messageDiv);

  if (autoScroll) {
    chatbotBody.scrollTop = chatbotBody.scrollHeight;
  }
  
  // Actualizar indicadores de scroll
  setTimeout(() => {
    updateScrollIndicators();
  }, 100);

  return messageDiv;
}

// Función para mostrar indicador de escritura
function showTypingIndicator(autoScroll = true) {
  const typingDiv = document.createElement('div');
  typingDiv.classList.add('typing-indicator');
  typingDiv.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
  chatbotBody.appendChild(typingDiv);

  if (autoScroll) {
    chatbotBody.scrollTop = chatbotBody.scrollHeight;
  }
  
  // Actualizar indicadores de scroll
  setTimeout(() => {
    updateScrollIndicators();
  }, 100);
  
  return typingDiv;
}

// Función para mostrar opciones de FAQ
function showFAQOptions() {
  console.log('📋 Mostrando opciones FAQ');
  
  const optionsDiv = document.createElement('div');
  optionsDiv.classList.add('faq-options');
  
  Object.keys(faqData).forEach(key => {
    console.log('🔨 Creando botón para:', key, faqData[key].pregunta);
    
    const button = document.createElement('button');
    button.type = 'button';
    button.classList.add('faq-button');
    button.dataset.question = key;
    
    const questionDiv = document.createElement('div');
    questionDiv.classList.add('question-text');
    
    const icon = document.createElement('i');
    icon.className = faqData[key].icon;
    
    const text = document.createTextNode(faqData[key].pregunta);
    
    questionDiv.appendChild(icon);
    questionDiv.appendChild(text);
    button.appendChild(questionDiv);
    
    // Respuesta directa como en chatbot.html
    button.onclick = () => {
      console.log('🖱️ Click en botón FAQ:', key);
      handleFAQResponse(button);
    };
    optionsDiv.appendChild(button);
  });
  
  chatbotBody.appendChild(optionsDiv);
  chatbotBody.scrollTop = chatbotBody.scrollHeight;
  
  console.log('✅ Opciones FAQ agregadas al DOM');
  
  // Actualizar indicadores de scroll
  setTimeout(() => {
    updateScrollIndicators();
  }, 100);
}

// Función para manejar respuesta de FAQ
function handleFAQResponse(button) {
  if (isBotResponding) return;

  const key = button.dataset.question;

  // Verificar si tenemos los datos necesarios
  if (!key || !faqData[key]) {
    console.error('❌ No se encontró la clave o los datos FAQ');
    return;
  }

  isBotResponding = true;

  // Ocultar opciones FAQ y limpiar cualquier espaciador previo
  const faqOptions = chatbotBody.querySelector('.faq-options');
  if (faqOptions) {
    faqOptions.style.display = 'none';
  }
  const prevSpacer = chatbotBody.querySelector('.chatbot-typing-spacer');
  if (prevSpacer) {
    prevSpacer.remove();
  }

  // Insertar el mensaje del usuario y el indicador de escritura al final del chat
  const userMsg = addMessage('user', faqData[key].pregunta, false);
  const typingIndicator = showTypingIndicator(false);

  // Calcular posición para que el mensaje enviado quede directamente arriba en vista
  const targetScrollTop = userMsg ? Math.max(0, userMsg.offsetTop - 16) : 0;

  // Espaciador temporal mientras escribe el bot: evita que al ocultar .faq-options
  // el contenedor pierda altura y regrese el scroll al mensaje de bienvenida
  const requiredHeight = targetScrollTop + chatbotBody.clientHeight;
  const missingHeight = requiredHeight - chatbotBody.scrollHeight;
  let spacer = null;
  if (missingHeight > 0) {
    spacer = document.createElement('div');
    spacer.className = 'chatbot-typing-spacer';
    spacer.style.height = `${missingHeight + 8}px`;
    spacer.style.flexShrink = '0';
    spacer.style.pointerEvents = 'none';
    chatbotBody.appendChild(spacer);
  }

  chatbotBody.scrollTop = targetScrollTop;
  updateScrollIndicators();

  // Simular tiempo de respuesta y reemplazar en el mismo sitio sin saltos de scroll
  setTimeout(() => {
    typingIndicator.remove();
    if (spacer) {
      spacer.remove();
    }

    if (!userMsg || !chatbotBody.contains(userMsg)) {
      isBotResponding = false;
      return;
    }

    // Agregar respuesta del bot justo debajo de la pregunta del usuario
    addMessage('bot', faqData[key].respuesta, false);

    // Mover las opciones FAQ debajo de la última respuesta
    if (faqOptions) {
      chatbotBody.appendChild(faqOptions);
      faqOptions.style.display = 'flex';
    }

    // Mantener el scroll enfocado directamente en el mensaje enviado y su respuesta
    chatbotBody.scrollTop = Math.max(0, userMsg.offsetTop - 16);

    isBotResponding = false;

    setTimeout(() => {
      updateScrollIndicators();
    }, 100);
  }, 700);
}

// Función para limpiar el chat
function clearChat() {
  chatbotBody.innerHTML = '';
  chatbotInitialized = false;
  isBotResponding = false;
  
  // Recrear el indicador de scroll
  setupScrollIndicators();
  
  // Actualizar indicadores de scroll
  setTimeout(() => {
    updateScrollIndicators();
  }, 100);
}

// Event listeners para el chatbot
chatbotButton.addEventListener('click', openChatbot);
closeChatbot.addEventListener('click', closeChatbotFunc);
chatbotOverlay.addEventListener('click', closeChatbotFunc);

// Prevenir que el clic en el contenedor cierre el chatbot
chatbotContainer.addEventListener('click', (e) => {
  e.stopPropagation();
});

// Cerrar chatbot con tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && chatbotOpen) {
    closeChatbotFunc();
  }
});

// Inicializar chatbot como cerrado
chatbotContainer.classList.add('hidden');

// === FUNCIONALIDAD AR/3D ===

// Elementos del modal AR
const arModal = document.getElementById('ar-modal');
const closeArBtn = document.getElementById('close-ar');
const arViewerContainer = document.getElementById('ar-viewer-container');

// Estado del AR
let arOpen = false;

// Función para abrir el visor AR
function openARViewer() {
  console.log('🥽 Abriendo visor AR/3D');
  
  arOpen = true;
  arModal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  
  // Mostrar loading
  showARLoading();
  
  // Cargar el visor AR después de un momento
  setTimeout(() => {
    loadARViewer();
  }, 500);
  
  setTimeout(() => {
    arModal.classList.add('active');
  }, 100);
}

// Función para mostrar loading
function showARLoading() {
  arViewerContainer.innerHTML = `
    <div class="ar-loading">
      <i class="fas fa-spinner"></i>
      <p>Cargando visor 3D/AR...</p>
      <small>Preparando experiencia inmersiva</small>
    </div>
  `;
}

// Función para cargar el visor AR/3D - Playeras
function loadARViewer() {
  console.log('📱 Cargando contenido 3D - Playeras');
  const customUrl = window.UTP_CONFIG && window.UTP_CONFIG.CUSTOM_AR_URL_PLAYERAS;

  if (customUrl) {
    const iframe = document.createElement('iframe');
    iframe.id = 'ar-visor';
    iframe.src = customUrl;
    iframe.allow = 'web-share;camera;gyroscope;accelerometer;magnetometer;autoplay;fullscreen;xr-spatial-tracking;geolocation;';
    iframe.style.cssText = 'width:100%;height:100%;border:none;display:block;';
    arViewerContainer.innerHTML = '';
    arViewerContainer.appendChild(iframe);
    return;
  }

  if (window.UTP3DViewer) {
    window.UTP3DViewer.mount('ar-viewer-container', 'playera');
  }
}

// Función para cerrar el AR
function closeARViewer() {
  console.log('❌ Cerrando visor AR');
  
  arOpen = false;
  arModal.classList.remove('active');
  document.body.style.overflow = 'auto';
  
  // Limpiar el contenido AR/3D
  setTimeout(() => {
    if (!arOpen) {
      if (window.UTP3DViewer) {
        window.UTP3DViewer.destroy('ar-viewer-container');
      }
      arModal.classList.add('hidden');
      arViewerContainer.innerHTML = '';
    }
  }, 300);
}

// Event listeners para AR
closeArBtn.addEventListener('click', closeARViewer);

// Cerrar AR al hacer clic fuera del contenido
arModal.addEventListener('click', (e) => {
  if (e.target === arModal) {
    closeARViewer();
  }
});

// Cerrar AR con tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && arOpen) {
    closeARViewer();
  }
});

console.log('🚀 Sistema AR/3D inicializado correctamente');

// === FUNCIONES AR PARA TAZAS ===

// Referencias DOM para Tazas AR
const arModalTazas = document.getElementById('ar-modal-tazas');
const arViewerContainerTazas = document.getElementById('ar-viewer-container-tazas');
const closeArBtnTazas = document.getElementById('close-ar-tazas');

// Estado del AR Tazas
let arOpenTazas = false;

// Función para abrir el visor AR de Tazas
function openARViewerTazas() {
  console.log('🥽 Abriendo visor AR/3D - Tazas');
  
  arOpenTazas = true;
  arModalTazas.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  
  // Mostrar loading
  showARLoadingTazas();
  
  // Cargar el visor AR después de un momento
  setTimeout(() => {
    loadARViewerTazas();
  }, 500);
  
  setTimeout(() => {
    arModalTazas.classList.add('active');
  }, 100);
}

// Función para mostrar loading Tazas
function showARLoadingTazas() {
  arViewerContainerTazas.innerHTML = `
    <div class="ar-loading">
      <i class="fas fa-spinner"></i>
      <p>Cargando visor 3D/AR...</p>
      <small>Preparando experiencia inmersiva - Taza</small>
    </div>
  `;
}

// Función para cargar el visor AR/3D de Tazas
function loadARViewerTazas() {
  console.log('📱 Cargando contenido 3D - Tazas');
  const customUrl = window.UTP_CONFIG && window.UTP_CONFIG.CUSTOM_AR_URL_TAZAS;

  if (customUrl) {
    const iframe = document.createElement('iframe');
    iframe.id = 'ar-visor-tazas';
    iframe.src = customUrl;
    iframe.allow = 'web-share;camera;gyroscope;accelerometer;magnetometer;autoplay;fullscreen;xr-spatial-tracking;geolocation;';
    iframe.style.cssText = 'width:100%;height:100%;border:none;display:block;';
    arViewerContainerTazas.innerHTML = '';
    arViewerContainerTazas.appendChild(iframe);
    return;
  }

  if (window.UTP3DViewer) {
    window.UTP3DViewer.mount('ar-viewer-container-tazas', 'taza');
  }
}

// Función para cerrar el AR de Tazas
function closeARViewerTazas() {
  console.log('❌ Cerrando visor AR - Tazas');
  
  arOpenTazas = false;
  arModalTazas.classList.remove('active');
  document.body.style.overflow = 'auto';
  
  // Limpiar el contenido AR/3D
  setTimeout(() => {
    if (!arOpenTazas) {
      if (window.UTP3DViewer) {
        window.UTP3DViewer.destroy('ar-viewer-container-tazas');
      }
      arModalTazas.classList.add('hidden');
      arViewerContainerTazas.innerHTML = '';
    }
  }, 300);
}

// Event listeners para AR Tazas
if (closeArBtnTazas) {
  closeArBtnTazas.addEventListener('click', closeARViewerTazas);
}

// Cerrar AR Tazas al hacer clic fuera del contenido
if (arModalTazas) {
  arModalTazas.addEventListener('click', (e) => {
    if (e.target === arModalTazas) {
      closeARViewerTazas();
    }
  });
}

// Cerrar AR Tazas con tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && arOpenTazas) {
    closeARViewerTazas();
  }
});

console.log('🚀 Sistema AR/3D para Tazas inicializado correctamente');