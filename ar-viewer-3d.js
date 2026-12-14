// ============================================================================
// VISOR 3D INTERACTIVO INTEGRADO (TAZAS Y PLAYERAS UTP)
// Reemplaza los visores caducados de Onirix (404) con WebGL / Three.js propio
// ============================================================================
(function () {
  let threeLoadPromise = null;
  const activeInstances = {};

  function ensureThreeJS() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threeLoadPromise) return threeLoadPromise;

    threeLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
      script.onload = () => resolve(window.THREE);
      script.onerror = () => reject(new Error("No se pudo cargar Three.js"));
      document.head.appendChild(script);
    });
    return threeLoadPromise;
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function injectViewerControlsStyles() {
    if (document.getElementById("utp-3d-controls-style")) return;
    const style = document.createElement("style");
    style.id = "utp-3d-controls-style";
    style.textContent = `
      .utp-3d-wrapper {
        width: 100%;
        height: 100%;
        position: relative;
        background: radial-gradient(circle at 50% 35%, #1e3a2b 0%, #0b1410 75%);
        overflow: hidden;
        user-select: none;
        touch-action: none;
      }
      .utp-3d-canvas {
        width: 100%;
        height: 100%;
        display: block;
        cursor: grab;
      }
      .utp-3d-canvas:active {
        cursor: grabbing;
      }
      .utp-3d-toolbar {
        position: absolute;
        bottom: 18px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 10px 16px;
        background: rgba(15, 23, 42, 0.85);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(191, 164, 58, 0.45);
        border-radius: 999px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
        z-index: 20;
        max-width: calc(100% - 24px);
      }
      .utp-3d-btn {
        background: rgba(255, 255, 255, 0.1);
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .utp-3d-btn:hover, .utp-3d-btn.active {
        background: linear-gradient(135deg, #005e3a, #bfa43a);
        border-color: #ffd700;
        color: #fff;
      }
      .utp-3d-swatch {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.5);
        cursor: pointer;
        transition: transform 0.2s ease, border-color 0.2s ease;
        padding: 0;
      }
      .utp-3d-swatch:hover, .utp-3d-swatch.active {
        transform: scale(1.18);
        border-color: #ffd700;
        box-shadow: 0 0 8px rgba(255, 215, 0, 0.7);
      }
      .utp-3d-hint {
        position: absolute;
        top: 14px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.55);
        color: #e2e8f0;
        padding: 6px 14px;
        border-radius: 999px;
        font-size: 12px;
        pointer-events: none;
        white-space: nowrap;
        border: 1px solid rgba(255, 255, 255, 0.12);
      }
    `;
    document.head.appendChild(style);
  }

  function createMugTexture(THREE, utpImg, loboImg) {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");

    // Fondo cerámico blanco brillante
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Franjas institucionales superior e inferior
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, "#005e3a");
    grad.addColorStop(0.5, "#006341");
    grad.addColorStop(1, "#bfa43a");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 55, canvas.width, 36);
    ctx.fillRect(0, canvas.height - 91, canvas.width, 36);

    // Lado frontal: Logo UTP
    if (utpImg) {
      const targetH = 440;
      const targetW = (utpImg.width / utpImg.height) * targetH;
      ctx.drawImage(utpImg, 520 - targetW / 2, (canvas.height - targetH) / 2 - 20, targetW, targetH);
    }

    ctx.fillStyle = "#005e3a";
    ctx.font = "bold 46px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LABORATORIO DE MERCADOTECNIA", 520, canvas.height - 150);

    // Lado posterior: Escudo UTP Parral
    if (loboImg) {
      const targetH = 560;
      const targetW = (loboImg.width / loboImg.height) * targetH;
      ctx.drawImage(loboImg, 1520 - targetW / 2, (canvas.height - targetH) / 2, targetW, targetH);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
  }

  function buildMugGroup(THREE, utpImg, loboImg) {
    const group = new THREE.Group();
    const radius = 1.15;
    const height = 2.65;
    const thickness = 0.09;

    const wrapTexture = createMugTexture(THREE, utpImg, loboImg);

    const outerMat = new THREE.MeshPhysicalMaterial({
      map: wrapTexture,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12
    });

    const whiteCeramicMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.8
    });

    const innerGreenMat = new THREE.MeshPhysicalMaterial({
      color: 0x005e3a,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.7,
      side: THREE.BackSide
    });

    // Pared exterior
    const outerGeo = new THREE.CylinderGeometry(radius, radius * 0.97, height, 64, 1, true);
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    group.add(outerMesh);

    // Pared interior (color verde UTP estilo taza bicolor institucional)
    const innerGeo = new THREE.CylinderGeometry(radius - thickness, (radius - thickness) * 0.97, height - 0.12, 64, 1, true);
    const innerMesh = new THREE.Mesh(innerGeo, innerGreenMat);
    innerMesh.position.y = 0.06;
    group.add(innerMesh);

    // Borde superior redondeado (labio de la taza)
    const rimGeo = new THREE.TorusGeometry(radius - thickness / 2, thickness / 2, 20, 64);
    const rimMesh = new THREE.Mesh(rimGeo, whiteCeramicMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = height / 2;
    group.add(rimMesh);

    // Base inferior y fondo interno
    const bottomGeo = new THREE.CylinderGeometry(radius * 0.97, radius * 0.95, 0.14, 64);
    const bottomMesh = new THREE.Mesh(bottomGeo, whiteCeramicMat);
    bottomMesh.position.y = -height / 2 + 0.07;
    group.add(bottomMesh);

    const innerBottomGeo = new THREE.CircleGeometry((radius - thickness) * 0.97, 64);
    const innerBottomMat = new THREE.MeshStandardMaterial({ color: 0x004d30, roughness: 0.25 });
    const innerBottomMesh = new THREE.Mesh(innerBottomGeo, innerBottomMat);
    innerBottomMesh.rotation.x = -Math.PI / 2;
    innerBottomMesh.position.y = -height / 2 + 0.15;
    group.add(innerBottomMesh);

    // Asa ergonómica en curva C
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(radius - 0.04, 0.82, 0),
      new THREE.Vector3(radius + 0.62, 0.76, 0),
      new THREE.Vector3(radius + 0.72, 0.0, 0),
      new THREE.Vector3(radius + 0.58, -0.76, 0),
      new THREE.Vector3(radius - 0.05, -0.82, 0)
    ]);
    const handleGeo = new THREE.TubeGeometry(curve, 48, 0.135, 20, false);
    const handleMesh = new THREE.Mesh(handleGeo, whiteCeramicMat);
    group.add(handleMesh);

    group.rotation.y = -0.55;
    return group;
  }

  function createLogoDecalTexture(THREE, img, subtitleText, textColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (img) {
      const maxW = 760;
      const maxH = 680;
      const ratio = Math.min(maxW / img.width, maxH / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2 - 40, w, h);
    }

    if (subtitleText) {
      ctx.fillStyle = textColor || "#bfa43a";
      ctx.font = "bold 54px 'Segoe UI', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(subtitleText, canvas.width / 2, 880);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }

  function buildTShirtGroup(THREE, utpImg, loboImg) {
    const group = new THREE.Group();

    const fabricMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.02
    });

    const collarAccentMat = new THREE.MeshStandardMaterial({
      color: 0x005e3a,
      roughness: 0.7
    });

    // Torso contorneado (elíptico en X/Z para forma real de playera)
    const torsoGeo = new THREE.CylinderGeometry(1.12, 1.08, 2.75, 48, 16, false);
    torsoGeo.scale(1.0, 1.0, 0.54);
    // Suavizar hombros en la parte superior
    const pos = torsoGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      if (y > 0.6) {
        const factor = 1 + ((y - 0.6) / 0.78) * 0.14;
        pos.setX(i, x * factor);
      }
    }
    torsoGeo.computeVertexNormals();

    const torsoMesh = new THREE.Mesh(torsoGeo, fabricMat);
    torsoMesh.position.y = -0.15;
    group.add(torsoMesh);

    // Hombros redondeados superiores
    const shoulderGeo = new THREE.SphereGeometry(1.18, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42);
    shoulderGeo.scale(1.08, 0.36, 0.53);
    const shoulderMesh = new THREE.Mesh(shoulderGeo, fabricMat);
    shoulderMesh.position.y = 1.15;
    group.add(shoulderMesh);

    // Cuello redondo acanalado (Crew neck)
    const collarGeo = new THREE.TorusGeometry(0.46, 0.075, 18, 48);
    collarGeo.scale(1.05, 0.72, 1.0);
    const collarMesh = new THREE.Mesh(collarGeo, collarAccentMat);
    collarMesh.rotation.x = Math.PI / 2 + 0.14;
    collarMesh.position.set(0, 1.43, 0.04);
    group.add(collarMesh);

    const neckInsideGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.22, 36);
    neckInsideGeo.scale(1.0, 1.0, 0.68);
    const neckInsideMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
    const neckInside = new THREE.Mesh(neckInsideGeo, neckInsideMat);
    neckInside.position.set(0, 1.38, 0.03);
    group.add(neckInside);

    // Mangas izquierda y derecha
    function createSleeve(side) {
      const sleeveGroup = new THREE.Group();
      const sleeveGeo = new THREE.CylinderGeometry(0.42, 0.48, 1.12, 36, 1, false);
      sleeveGeo.scale(1.0, 1.0, 0.82);
      const sleeveMesh = new THREE.Mesh(sleeveGeo, fabricMat);
      sleeveGroup.add(sleeveMesh);

      const cuffGeo = new THREE.TorusGeometry(0.42, 0.035, 14, 36);
      cuffGeo.scale(1.0, 0.82, 1.0);
      const cuffMesh = new THREE.Mesh(cuffGeo, collarAccentMat);
      cuffMesh.rotation.x = Math.PI / 2;
      cuffMesh.position.y = -0.55;
      sleeveGroup.add(cuffMesh);

      sleeveGroup.position.set(side * 1.42, 0.78, 0);
      sleeveGroup.rotation.z = side * 0.92;
      return sleeveGroup;
    }

    group.add(createSleeve(-1));
    group.add(createSleeve(1));

    // Estampado frontal (Pecho: Logo UTP) sobre superficie ligeramente curva
    const frontTex = createLogoDecalTexture(THREE, utpImg, "IDENTIDAD UTP", "#bfa43a");
    const frontMat = new THREE.MeshBasicMaterial({
      map: frontTex,
      transparent: true,
      depthWrite: false
    });
    const frontGeo = new THREE.CylinderGeometry(1.19, 1.16, 1.15, 32, 1, true, -0.46, 0.92);
    frontGeo.scale(1.0, 1.0, 0.548);
    const frontDecal = new THREE.Mesh(frontGeo, frontMat);
    frontDecal.position.y = 0.35;
    group.add(frontDecal);

    // Estampado trasero (Espalda: Escudo Lobo UTP)
    const backTex = createLogoDecalTexture(THREE, loboImg, "UT PARRAL", "#005e3a");
    const backMat = new THREE.MeshBasicMaterial({
      map: backTex,
      transparent: true,
      depthWrite: false
    });
    const backGeo = new THREE.CylinderGeometry(1.19, 1.16, 1.35, 32, 1, true, Math.PI - 0.48, 0.96);
    backGeo.scale(1.0, 1.0, 0.548);
    const backDecal = new THREE.Mesh(backGeo, backMat);
    backDecal.position.y = 0.25;
    group.add(backDecal);

    group.userData.setShirtColor = function (hexColor, collarHex) {
      fabricMat.color.setHex(hexColor);
      collarAccentMat.color.setHex(collarHex);
    };

    return group;
  }

  async function mount3DViewer(containerId, productType) {
    const container = document.getElementById(containerId);
    if (!container) return;

    destroy3DViewer(containerId);
    injectViewerControlsStyles();

    try {
      const [THREE, utpImg, loboImg] = await Promise.all([
        ensureThreeJS(),
        loadImage("img/logos/UTP.png"),
        loadImage("img/logos/LOBO.png")
      ]);

      // Si el modal se cerró mientras cargaba
      if (!document.body.contains(container)) return;

      container.innerHTML = "";
      const wrapper = document.createElement("div");
      wrapper.className = "utp-3d-wrapper";

      const hint = document.createElement("div");
      hint.className = "utp-3d-hint";
      hint.innerHTML = '<i class="fas fa-hand-pointer"></i> Arrastra para girar 360° • Rueda o pellizca para zoom';
      wrapper.appendChild(hint);

      const toolbar = document.createElement("div");
      toolbar.className = "utp-3d-toolbar";
      wrapper.appendChild(toolbar);

      container.appendChild(wrapper);

      const width = wrapper.clientWidth || window.innerWidth;
      const height = wrapper.clientHeight || (window.innerHeight - 130);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.4, 5.6);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.domElement.className = "utp-3d-canvas";
      wrapper.insertBefore(renderer.domElement, hint);

      // Iluminación de estudio de 3 puntos
      const ambient = new THREE.AmbientLight(0xffffff, 0.72);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xffe8a3, 0.45);
      fillLight.position.set(-5, 2, 3);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0x34d399, 0.4);
      rimLight.position.set(0, 4, -6);
      scene.add(rimLight);

      // Sombra/pedestal circular sutil debajo del modelo
      const shadowCanvas = document.createElement("canvas");
      shadowCanvas.width = 256;
      shadowCanvas.height = 256;
      const sCtx = shadowCanvas.getContext("2d");
      const sGrad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
      sGrad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
      sGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      sCtx.fillStyle = sGrad;
      sCtx.fillRect(0, 0, 256, 256);
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 4.2),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -1.65;
      scene.add(shadowPlane);

      const model = productType === "taza"
        ? buildMugGroup(THREE, utpImg, loboImg)
        : buildTShirtGroup(THREE, utpImg, loboImg);
      scene.add(model);

      // Estado interactivo de cámara/rotación
      let autoRotate = true;
      let isDragging = false;
      let prevX = 0;
      let prevY = 0;
      let rotY = model.rotation.y;
      let rotX = 0.08;
      let targetZoom = 5.6;
      let pinchStartDist = 0;

      // Construir barra de herramientas según producto
      if (productType === "playera") {
        const colors = [
          { name: "Blanca", hex: 0xffffff, collar: 0x005e3a, css: "#ffffff" },
          { name: "Verde UTP", hex: 0x005e3a, collar: 0xbfa43a, css: "#005e3a" },
          { name: "Negra", hex: 0x1e293b, collar: 0xbfa43a, css: "#1e293b" },
          { name: "Gris", hex: 0x94a3b8, collar: 0x005e3a, css: "#94a3b8" }
        ];
        colors.forEach((c, idx) => {
          const swatch = document.createElement("button");
          swatch.className = "utp-3d-swatch" + (idx === 0 ? " active" : "");
          swatch.style.backgroundColor = c.css;
          swatch.title = "Color: " + c.name;
          swatch.onclick = () => {
            toolbar.querySelectorAll(".utp-3d-swatch").forEach((b) => b.classList.remove("active"));
            swatch.classList.add("active");
            model.userData.setShirtColor(c.hex, c.collar);
          };
          toolbar.appendChild(swatch);
        });
      } else {
        const sizes = [
          { label: "11 oz ($70)", scale: 1.0 },
          { label: "15 oz ($90)", scale: 1.14 }
        ];
        sizes.forEach((s, idx) => {
          const btn = document.createElement("button");
          btn.className = "utp-3d-btn" + (idx === 0 ? " active" : "");
          btn.textContent = s.label;
          btn.onclick = () => {
            toolbar.querySelectorAll(".utp-3d-size").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            model.scale.set(s.scale, s.scale, s.scale);
          };
          btn.classList.add("utp-3d-size");
          toolbar.appendChild(btn);
        });
      }

      const autoBtn = document.createElement("button");
      autoBtn.className = "utp-3d-btn active";
      autoBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Auto-giro';
      autoBtn.onclick = () => {
        autoRotate = !autoRotate;
        autoBtn.classList.toggle("active", autoRotate);
      };
      toolbar.appendChild(autoBtn);

      const resetBtn = document.createElement("button");
      resetBtn.className = "utp-3d-btn";
      resetBtn.innerHTML = '<i class="fas fa-redo"></i> Centrar';
      resetBtn.onclick = () => {
        rotY = productType === "taza" ? -0.55 : 0;
        rotX = 0.08;
        targetZoom = 5.6;
      };
      toolbar.appendChild(resetBtn);

      // Eventos de ratón y táctiles
      const dom = renderer.domElement;
      dom.addEventListener("pointerdown", (e) => {
        isDragging = true;
        prevX = e.clientX;
        prevY = e.clientY;
      });

      const onPointerMove = (e) => {
        if (!isDragging) return;
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        prevX = e.clientX;
        prevY = e.clientY;
        rotY += dx * 0.01;
        rotX = Math.max(-0.65, Math.min(0.75, rotX + dy * 0.008));
      };

      const onPointerUp = () => {
        isDragging = false;
      };

      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);

      dom.addEventListener("wheel", (e) => {
        e.preventDefault();
        targetZoom = Math.max(3.4, Math.min(8.5, targetZoom + e.deltaY * 0.004));
      }, { passive: false });

      dom.addEventListener("touchstart", (e) => {
        if (e.touches.length === 2) {
          isDragging = false;
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          pinchStartDist = Math.hypot(dx, dy);
        }
      }, { passive: true });

      dom.addEventListener("touchmove", (e) => {
        if (e.touches.length === 2 && pinchStartDist > 0) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          const delta = pinchStartDist - dist;
          pinchStartDist = dist;
          targetZoom = Math.max(3.4, Math.min(8.5, targetZoom + delta * 0.015));
        }
      }, { passive: true });

      const onResize = () => {
        if (!wrapper.clientWidth || !wrapper.clientHeight) return;
        camera.aspect = wrapper.clientWidth / wrapper.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(wrapper.clientWidth, wrapper.clientHeight);
      };
      window.addEventListener("resize", onResize);

      let animId = null;
      function animate() {
        animId = requestAnimationFrame(animate);
        if (autoRotate && !isDragging) {
          rotY += 0.007;
        }
        model.rotation.y += (rotY - model.rotation.y) * 0.14;
        model.rotation.x += (rotX - model.rotation.x) * 0.14;
        camera.position.z += (targetZoom - camera.position.z) * 0.12;
        camera.lookAt(0, 0.05, 0);
        renderer.render(scene, camera);
      }
      animate();

      activeInstances[containerId] = {
        cleanup() {
          if (animId) cancelAnimationFrame(animId);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("resize", onResize);
          renderer.dispose();
        }
      };
    } catch (err) {
      console.error("Error iniciando visor 3D:", err);
      container.innerHTML = `
        <div class="ar-loading">
          <i class="fas fa-exclamation-circle" style="animation:none;"></i>
          <p>No se pudo inicializar el visor 3D en este dispositivo.</p>
        </div>
      `;
    }
  }

  function destroy3DViewer(containerId) {
    if (activeInstances[containerId]) {
      activeInstances[containerId].cleanup();
      delete activeInstances[containerId];
    }
  }

  window.UTP3DViewer = {
    mount: mount3DViewer,
    destroy: destroy3DViewer
  };
})();
