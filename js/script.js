/* ==================== CONFIGURACIÓN DE YOUTUBE ==================== */
// Reemplaza SOLO el ID del video (lo que va después de v= o youtu.be/)
const YOUTUBE_VIDEO_ID = "RSssgaiKBn8";

/* ==================== 1. INTRO 3D: RAMO DE LIRIOS DEL VIDEO ==================== */
const introScreen = document.getElementById("intro-screen");
const usbScreen = document.getElementById("usb-screen");
const desktopScreen = document.getElementById("desktop-screen");
const canvas = document.getElementById("flower-canvas");

const isMobileViewport = () => window.matchMedia("(max-width: 768px)").matches;

let introStopped = false;
let introAnimId = null;

function closeAllWindows() {
  document.querySelectorAll(".xp-window").forEach((win) => {
    win.style.display = "none";
    const video = win.querySelector("video");
    if (video) video.pause();
  });
  const ytIframe = document.getElementById("yt-iframe");
  if (ytIframe) ytIframe.src = "";
  const voiceAudio = document.getElementById("voice-audio");
  if (voiceAudio) voiceAudio.pause();
  const tabs = document.getElementById("taskbar-tabs");
  if (tabs) tabs.innerHTML = "";
}

function goToUsbScreen() {
  if (introStopped) return;
  introStopped = true;
  if (introAnimId) cancelAnimationFrame(introAnimId);
  introScreen.classList.remove("active");
  usbScreen.classList.add("active");
}

document.getElementById("skip-intro-btn")?.addEventListener("click", goToUsbScreen);

(function initIntro3D() {
  if (!canvas || typeof THREE === "undefined") {
    setTimeout(goToUsbScreen, 4000);
    return;
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x060508, 0.04);

  const getViewportSize = () => ({
    w: window.innerWidth || document.documentElement.clientWidth,
    h: window.innerHeight || document.documentElement.clientHeight,
  });

  const initialSize = getViewportSize();
  const camera = new THREE.PerspectiveCamera(40, initialSize.w / initialSize.h, 0.1, 100);
  camera.position.set(0, 0.35, 11.2);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(initialSize.w, initialSize.h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  scene.add(new THREE.AmbientLight(0xffe6f2, 0.85));

  const keyLight = new THREE.DirectionalLight(0xfff5fa, 1.45);
  keyLight.position.set(4, 9, 8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9ef07a, 0.7);
  rimLight.position.set(-6, -2, -4);
  scene.add(rimLight);

  const bouquetGroup = new THREE.Group();
  bouquetGroup.position.set(0, -0.55, 0);
  scene.add(bouquetGroup);

  const voxels = [];
  const voxelSize = 0.115;

  const occupied = new Set();
  function addVoxel(x, y, z, colorHex, appearAt, group = "stem", meta = null) {
    const key = `${Math.round(x * 14)},${Math.round(y * 14)},${Math.round(z * 14)}`;
    if (occupied.has(key)) return;
    occupied.add(key);

    voxels.push({
      target: new THREE.Vector3(x, y, z),
      color: new THREE.Color(colorHex),
      appearAt,
      group,
      meta,
      scale: 0,
    });
  }

  const branches = [
    { p0: [0, -2.5, 0], p1: [-2.7, 0.2, 0.2], t0: 0.04, t1: 0.18 },
    { p0: [0, -2.5, 0], p1: [2.7, 0.2, 0.2], t0: 0.04, t1: 0.18 },
    { p0: [0, -2.5, 0], p1: [-1.9, 1.3, 0.35], t0: 0.05, t1: 0.20 },
    { p0: [0, -2.5, 0], p1: [1.9, 1.3, 0.35], t0: 0.05, t1: 0.20 },
    { p0: [0, -2.5, 0], p1: [-1.1, 2.3, -0.25], t0: 0.06, t1: 0.22 },
    { p0: [0, -2.5, 0], p1: [1.1, 2.3, -0.25], t0: 0.06, t1: 0.22 },
    { p0: [0, -2.5, 0], p1: [0.0, 2.9, 0.15], t0: 0.07, t1: 0.24 },
    { p0: [0, -2.5, 0], p1: [-0.45, 3.4, -0.35], t0: 0.08, t1: 0.26 },
    { p0: [0, -2.5, 0], p1: [0.55, 3.3, -0.2], t0: 0.08, t1: 0.26 },
  ];

  branches.forEach((b, bIdx) => {
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const curve = Math.sin(f * Math.PI) * 0.28;
      const x = b.p0[0] + (b.p1[0] - b.p0[0]) * f + (bIdx % 2 === 0 ? -curve * 0.45 : curve * 0.45);
      const y = b.p0[1] + (b.p1[1] - b.p0[1]) * f;
      const z = b.p0[2] + (b.p1[2] - b.p0[2]) * f + Math.cos(f * Math.PI) * 0.18;

      const spread = f < 0.45 ? 0.42 : 0.16;
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          if (Math.abs(ox) + Math.abs(oy) > 1 && f > 0.35) continue;
          const col =
            (i + ox + oy) % 3 === 0
              ? 0x99e060
              : (i + ox) % 2 === 0
              ? 0x67be3f
              : 0x3f8426;
          addVoxel(
            x + ox * spread * 0.35,
            y + oy * spread * 0.25,
            z + ox * 0.05,
            col,
            b.t0 + (b.t1 - b.t0) * f,
            "stem"
          );
        }
      }
    }
  });

  const leaves = [
    { cx: -2.1, cy: -0.4, cz: 0.3, dir: -1, len: 1.3 },
    { cx: 2.1, cy: -0.4, cz: 0.3, dir: 1, len: 1.3 },
    { cx: -1.5, cy: 0.5, cz: 0.4, dir: -1, len: 1.0 },
    { cx: 1.5, cy: 0.5, cz: 0.4, dir: 1, len: 1.0 },
  ];
  leaves.forEach((lf) => {
    for (let s = 0; s <= 9; s++) {
      const u = s / 9;
      const lx = lf.cx + lf.dir * u * lf.len;
      const ly = lf.cy + Math.sin(u * Math.PI) * 0.45 - u * 0.25;
      addVoxel(lx, ly, lf.cz, u > 0.75 ? 0xb4eb77 : 0x56a837, 0.14 + u * 0.1, "stem");
    }
  });

  const buds = [
    { x: -0.45, y: 3.45, z: -0.35, col: 0xd9e8b8, delay: 0.24 },
    { x: 0.55, y: 3.35, z: -0.2, col: 0xd9e8b8, delay: 0.25 },
    { x: -1.25, y: 2.95, z: -0.3, col: 0xc494b8, delay: 0.26 },
    { x: 1.25, y: 2.9, z: -0.25, col: 0xc494b8, delay: 0.27 },
  ];
  buds.forEach((bd) => {
    for (let h = 0; h < 6; h++) {
      const r = h < 4 ? 0.16 : 0.08;
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        addVoxel(
          bd.x + Math.cos(ang) * r,
          bd.y + h * 0.12,
          bd.z + Math.sin(ang) * r,
          h < 2 ? 0x67be3f : bd.col,
          bd.delay + h * 0.015,
          "bud"
        );
      }
    }
  });

  function addStarLily({
    pos,
    rot,
    scale = 1,
    petalOuter,
    petalInner,
    throat,
    speckle,
    delay,
  }) {
    const origin = new THREE.Vector3(...pos);
    const euler = new THREE.Euler(...rot);
    const petalCount = 6;

    for (let p = 0; p < petalCount; p++) {
      const baseAngle = (p * Math.PI * 2) / petalCount;
      const length = (p % 2 === 0 ? 1.22 : 1.02) * scale;

      for (let step = 0; step <= 11; step++) {
        const u = step / 11;
        const radius = 0.12 + u * length;
        const width = Math.sin(u * Math.PI) * 0.26 * scale;
        const cupZ =
          u < 0.72
            ? Math.sin((u / 0.72) * Math.PI * 0.5) * 0.36 * scale
            : (0.36 - Math.pow((u - 0.72) / 0.28, 1.6) * 0.42) * scale;

        for (let w = -2; w <= 2; w++) {
          const wNorm = w / 2;
          if (Math.abs(wNorm) > 0.55 && (u < 0.18 || u > 0.86)) continue;

          const perpX = -Math.sin(baseAngle) * wNorm * width;
          const perpY = Math.cos(baseAngle) * wNorm * width;

          const local = new THREE.Vector3(
            Math.cos(baseAngle) * radius + perpX,
            Math.sin(baseAngle) * radius + perpY,
            cupZ
          );
          local.applyEuler(euler);
          local.add(origin);

          let col = petalOuter;
          if (u < 0.28) col = throat;
          else if (Math.abs(w) <= 1 && u > 0.28 && u < 0.72 && (step + p) % 3 === 0) col = speckle;
          else if (Math.abs(w) === 0) col = petalInner;

          const bloomDelay = delay + u * 0.16;
          addVoxel(local.x, local.y, local.z, col, bloomDelay, "lily", {
            center: origin,
            bloomStart: delay,
          });
        }
      }

      for (let s = 1; s <= 4; s++) {
        const local = new THREE.Vector3(
          Math.cos(baseAngle + 0.22) * s * 0.11 * scale,
          Math.sin(baseAngle + 0.22) * s * 0.11 * scale,
          0.22 + s * 0.08
        );
        local.applyEuler(euler);
        local.add(origin);
        addVoxel(local.x, local.y, local.z, s === 4 ? 0xf7d58b : 0xf4e8f0, delay + 0.08, "lily");
      }
    }
  }

  addStarLily({ pos: [0.0, 1.35, 0.75], rot: [-0.15, 0.05, 0.12], scale: 1.05, petalOuter: 0x8f3366, petalInner: 0xc9699b, throat: 0xf7d9ea, speckle: 0x45122d, delay: 0.24 });
  addStarLily({ pos: [-1.18, 1.65, 0.55], rot: [-0.12, 0.35, 0.38], scale: 0.94, petalOuter: 0x7e2a59, petalInner: 0xb8598d, throat: 0xf2cde2, speckle: 0x3b0f27, delay: 0.28 });
  addStarLily({ pos: [1.22, 1.55, 0.58], rot: [-0.1, -0.34, -0.32], scale: 0.96, petalOuter: 0x893062, petalInner: 0xc26397, throat: 0xf5d4e7, speckle: 0x3e1029, delay: 0.29 });
  addStarLily({ pos: [-0.55, 2.35, 0.25], rot: [-0.24, 0.2, 0.22], scale: 0.82, petalOuter: 0x742552, petalInner: 0xab4f83, throat: 0xebd0e1, speckle: 0x360d24, delay: 0.33 });
  addStarLily({ pos: [0.68, 2.28, 0.3], rot: [-0.22, -0.22, -0.18], scale: 0.84, petalOuter: 0x7d2958, petalInner: 0xb5578b, throat: 0xefd5e5, speckle: 0x380e25, delay: 0.34 });
  addStarLily({ pos: [-2.05, 0.62, 0.82], rot: [-0.05, 0.55, 0.62], scale: 0.86, petalOuter: 0xd8ccd2, petalInner: 0xf7f1f4, throat: 0xc7e096, speckle: 0x8f6b7d, delay: 0.31 });
  addStarLily({ pos: [2.1, 0.58, 0.82], rot: [-0.05, -0.52, -0.58], scale: 0.86, petalOuter: 0xd8ccd2, petalInner: 0xf7f1f4, throat: 0xc7e096, speckle: 0x8f6b7d, delay: 0.32 });

  const boxGeo = new THREE.BoxGeometry(voxelSize, voxelSize, voxelSize);
  const instanced = new THREE.InstancedMesh(
    boxGeo,
    new THREE.MeshStandardMaterial({ roughness: 0.58, metalness: 0.06 }),
    voxels.length
  );
  const dummy = new THREE.Object3D();

  voxels.forEach((v, i) => instanced.setColorAt(i, v.color));
  if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  bouquetGroup.add(instanced);

  const rainCount = 320;
  const rainPos = new Float32Array(rainCount * 3);
  const rainSpeed = new Float32Array(rainCount);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 11;
    rainPos[i * 3 + 1] = Math.random() * 12;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
    rainSpeed[i] = 0.045 + Math.random() * 0.075;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rainPoints = new THREE.Points(
    rainGeo,
    new THREE.PointsMaterial({ color: 0x8df06a, size: 0.1, transparent: true, opacity: 0.85 })
  );
  scene.add(rainPoints);

  const sparkCount = 600;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkBase = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    const v = voxels[i % voxels.length].target;
    sparkBase[i * 3] = v.x;
    sparkBase[i * 3 + 1] = v.y;
    sparkBase[i * 3 + 2] = v.z;
    sparkPos[i * 3] = v.x;
    sparkPos[i * 3 + 1] = v.y;
    sparkPos[i * 3 + 2] = v.z;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xf4c4dc,
    size: 0.11,
    transparent: true,
    opacity: 0,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  bouquetGroup.add(sparks);

  let mouseX = 0;
  let mouseY = 0;
  window.addEventListener("pointermove", (e) => {
    const { w, h } = getViewportSize();
    mouseX = (e.clientX / w - 0.5) * 2;
    mouseY = (e.clientY / h - 0.5) * 2;
  }, { passive: true });

  window.addEventListener("resize", () => {
    const { w, h } = getViewportSize();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  const DURATION_MS = 16000;
  const startTime = performance.now();
  const introText = document.getElementById("intro-text");

  function renderFrame(now) {
    if (introStopped) return;
    const t = Math.min((now - startTime) / DURATION_MS, 1);

    rainPoints.material.opacity = t < 0.32 ? 0.85 * (1 - t / 0.32) : 0;
    const rArr = rainGeo.attributes.position.array;
    for (let i = 0; i < rainCount; i++) {
      rArr[i * 3 + 1] -= rainSpeed[i];
      if (rArr[i * 3 + 1] < -4) rArr[i * 3 + 1] = 7.5;
    }
    rainGeo.attributes.position.needsUpdate = true;

    const dissolve = t > 0.76 ? (t - 0.76) / 0.24 : 0;

    for (let i = 0; i < voxels.length; i++) {
      const v = voxels[i];
      const visible = t >= v.appearAt;
      const targetScale = visible ? Math.max(0, 1 - dissolve * 1.35) : 0;
      v.scale += (targetScale - v.scale) * 0.14;

      dummy.position.copy(v.target);

      if (v.group === "lily" && v.meta) {
        const open = Math.min(Math.max((t - v.meta.bloomStart) / 0.22, 0), 1);
        dummy.position.lerp(v.meta.center, (1 - open) * 0.35);
      }

      if (dissolve > 0) {
        const wave = Math.sin(v.target.x * 1.6 + dissolve * 6) * 0.25;
        dummy.position.y += dissolve * 1.3 + wave * dissolve;
      }

      dummy.scale.setScalar(v.scale);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;

    if (dissolve > 0) {
      sparkMat.opacity = Math.min(dissolve * 1.6, 0.95);
      const sArr = sparkGeo.attributes.position.array;
      for (let i = 0; i < sparkCount; i++) {
        const bx = sparkBase[i * 3];
        const by = sparkBase[i * 3 + 1];
        const bz = sparkBase[i * 3 + 2];
        const waveY = Math.sin(bx * 1.8 + dissolve * 5.5) * 0.75;
        sArr[i * 3] = bx + Math.cos(i + dissolve * 4) * dissolve * 0.35;
        sArr[i * 3 + 1] = by + dissolve * 1.8 + waveY * dissolve;
        sArr[i * 3 + 2] = bz + Math.sin(i * 0.7) * dissolve * 0.25;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    }

    if (t > 0.44 && t < 0.95) {
      introText?.classList.add("visible");
    } else if (t >= 0.95) {
      introText?.classList.remove("visible");
    }

    bouquetGroup.rotation.y = Math.sin(t * Math.PI * 2) * 0.22 + mouseX * 0.2;
    bouquetGroup.rotation.x = -mouseY * 0.12;
    camera.position.z = (isMobileViewport() ? 13.4 : 11.2) - Math.sin(t * Math.PI) * 0.85;

    renderer.render(scene, camera);

    if (t < 1) {
      introAnimId = requestAnimationFrame(renderFrame);
    } else {
      goToUsbScreen();
    }
  }

  introAnimId = requestAnimationFrame(renderFrame);
})();

/* ==================== 2. MONITOR + USB DRAG & DROP (PC + TÁCTIL) ==================== */
const usbStick = document.getElementById("usb-stick");
const dropzone = document.getElementById("monitor-dropzone");
const monitorScreen = document.getElementById("monitor-screen");
const bootText = document.getElementById("monitor-boot-text");

let usbBooted = false;

function insertUsbAndBoot() {
  if (usbBooted) return;
  usbBooted = true;
  if (usbStick) {
    usbStick.style.opacity = "0";
    usbStick.style.pointerEvents = "none";
    usbStick.style.transform = "";
  }
  monitorScreen?.classList.add("booting");
  if (bootText) bootText.textContent = "loading memories...";

  setTimeout(() => {
    closeAllWindows();
    usbScreen?.classList.remove("active");
    desktopScreen?.classList.add("active");
    updateTaskbar();
  }, 1200);
}

usbStick?.addEventListener("dragstart", (e) => {
  e.dataTransfer?.setData("text/plain", "usb");
});

dropzone?.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("drag-over");
});

dropzone?.addEventListener("dragleave", () => {
  dropzone.classList.remove("drag-over");
});

dropzone?.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("drag-over");
  insertUsbAndBoot();
});

// Arrastre táctil / pointer para celular
let pointerDraggingUsb = false;
let usbStartX = 0;
let usbStartY = 0;
let usbMoved = false;

usbStick?.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  pointerDraggingUsb = true;
  usbMoved = false;
  usbStartX = e.clientX;
  usbStartY = e.clientY;
  usbStick.setPointerCapture?.(e.pointerId);
});

usbStick?.addEventListener("pointermove", (e) => {
  if (!pointerDraggingUsb || usbBooted) return;
  const dx = e.clientX - usbStartX;
  const dy = e.clientY - usbStartY;
  if (Math.hypot(dx, dy) > 8) usbMoved = true;
  usbStick.style.transform = `translate(${dx}px, ${dy}px)`;

  const dropRect = dropzone?.getBoundingClientRect();
  if (dropRect) {
    const over =
      e.clientX >= dropRect.left - 24 &&
      e.clientX <= dropRect.right + 24 &&
      e.clientY >= dropRect.top - 24 &&
      e.clientY <= dropRect.bottom + 24;
    dropzone.classList.toggle("drag-over", over);
  }
});

const finishUsbPointer = (e) => {
  if (!pointerDraggingUsb) return;
  pointerDraggingUsb = false;
  const dropRect = dropzone?.getBoundingClientRect();
  const droppedOnMonitor =
    dropRect &&
    e.clientX >= dropRect.left - 24 &&
    e.clientX <= dropRect.right + 24 &&
    e.clientY >= dropRect.top - 24 &&
    e.clientY <= dropRect.bottom + 24;

  dropzone?.classList.remove("drag-over");
  if (usbStick) usbStick.style.transform = "";

  if (droppedOnMonitor || !usbMoved) {
    insertUsbAndBoot();
  }
};

usbStick?.addEventListener("pointerup", finishUsbPointer);
usbStick?.addEventListener("pointercancel", finishUsbPointer);

/* ==================== 3. ESCRITORIO Y VENTANAS (DENTRO DEL CRT) ==================== */
let topZ = 20;
const crtDisplay = document.getElementById("crt-display");
const ytIframe = document.getElementById("yt-iframe");
const ytExternalLink = document.getElementById("yt-external-link");
const voiceAudio = document.getElementById("voice-audio");

if (ytExternalLink && YOUTUBE_VIDEO_ID !== "ID_DEL_VIDEO") {
  ytExternalLink.href = `https://www.youtube.com/watch?v=${YOUTUBE_VIDEO_ID}`;
}

function loadYouTube() {
  if (!ytIframe) return;
  if (!ytIframe.src && YOUTUBE_VIDEO_ID && YOUTUBE_VIDEO_ID !== "ID_DEL_VIDEO") {
    ytIframe.src = `https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}?rel=0&playsinline=1`;
  }
}

function stopYouTube() {
  if (!ytIframe) return;
  ytIframe.src = "";
}

function bringToFront(win) {
  topZ++;
  win.style.zIndex = topZ;
}

function openWindow(id) {
  if (isMobileViewport()) {
    document.querySelectorAll(".xp-window").forEach((w) => {
      if (w.id !== id) {
        w.style.display = "none";
        if (w.id === "win-song") stopYouTube();
        if (w.id === "win-voice" && voiceAudio) voiceAudio.pause();
      }
    });
  }
  const win = document.getElementById(id);
  if (!win) return;
  win.style.display = "flex";
  bringToFront(win);
  if (id === "win-song") {
    if (voiceAudio && !voiceAudio.paused) voiceAudio.pause();
    loadYouTube();
  }
  updateTaskbar();
}

function closeWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.style.display = "none";
  if (id === "win-song") stopYouTube();
  if (id === "win-voice" && voiceAudio) voiceAudio.pause();
  updateTaskbar();
}

document.querySelectorAll(".desktop-icon").forEach((icon) => {
  icon.addEventListener("click", () => openWindow(icon.dataset.window));
});

document.querySelectorAll(".close-btn").forEach((btn) => {
  btn.addEventListener("click", () => closeWindow(btn.dataset.close));
});

document.querySelectorAll(".xp-window").forEach((win) => {
  win.addEventListener("pointerdown", () => bringToFront(win));
  const titlebar = win.querySelector(".window-titlebar");
  if (!titlebar) return;

  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  titlebar.addEventListener("pointerdown", (e) => {
    if (isMobileViewport() || e.target.closest("button")) return;
    dragging = true;
    const rect = crtDisplay.getBoundingClientRect();
    offsetX = e.clientX - rect.left - win.offsetLeft;
    offsetY = e.clientY - rect.top - win.offsetTop;
    bringToFront(win);
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging || !crtDisplay || isMobileViewport()) return;
    const rect = crtDisplay.getBoundingClientRect();
    const taskbarHeight = 36;
    const topBarHeight = 26;
    const maxX = crtDisplay.clientWidth - win.offsetWidth;
    const maxY = crtDisplay.clientHeight - win.offsetHeight - taskbarHeight;

    const rawX = e.clientX - rect.left - offsetX;
    const rawY = e.clientY - rect.top - offsetY;

    const nextX = Math.min(Math.max(0, rawX), Math.max(0, maxX));
    const nextY = Math.min(Math.max(topBarHeight, rawY), Math.max(topBarHeight, maxY));

    win.style.left = nextX + "px";
    win.style.top = nextY + "px";
  });

  window.addEventListener("pointerup", () => {
    dragging = false;
  });
});

function updateTaskbar() {
  const tabs = document.getElementById("taskbar-tabs");
  if (!tabs) return;
  tabs.innerHTML = "";
  document.querySelectorAll(".xp-window").forEach((win) => {
    if (win.style.display && win.style.display !== "none") {
      const tab = document.createElement("button");
      tab.className = "task-tab";
      tab.type = "button";
      tab.textContent = win.querySelector(".window-titlebar span").textContent;
      tab.addEventListener("click", () => {
        win.style.display = "flex";
        bringToFront(win);
      });
      tabs.appendChild(tab);
    }
  });
}

function updateClock() {
  const clock = document.getElementById("taskbar-clock");
  if (!clock) return;
  const now = new Date();
  clock.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
updateClock();
setInterval(updateClock, 30000);

document.getElementById("start-btn")?.addEventListener("click", () => {
  openWindow("win-letter");
});

// Garantía inicial: nada abierto al cargar
closeAllWindows();

/* ==================== 4. GALERÍA DE FOTOS (PLACEHOLDERS) ==================== */
const photos = [
  { name: "photo_01.jpg", caption: "Reemplaza con tu foto 1", src: "imagenes/foto1.jpg" },
  { name: "photo_02.jpg", caption: "Reemplaza con tu foto 2", src: "imagenes/foto2.jpg" },
  { name: "photo_03.jpg", caption: "Reemplaza con tu foto 3", src: "imagenes/foto3.jpg" },
  { name: "photo_04.jpg", caption: "Reemplaza con tu foto 4", src: "imagenes/foto4.jpg" },
  { name: "photo_05.jpg", caption: "Reemplaza con tu foto 5", src: "imagenes/foto5.jpg" },
  { name: "photo_06.jpg", caption: "Reemplaza con tu foto 6", src: "imagenes/foto6.jpg" },
];

let currentPhotoIndex = 0;
const photoGrid = document.getElementById("photo-grid");
const photoViewer = document.getElementById("photo-viewer");
const photoTitle = document.getElementById("photo-window-title");
const photoFrame = document.getElementById("photo-frame");
const photoCounter = document.getElementById("photo-counter");

photos.forEach((p, idx) => {
  const card = document.createElement("div");
  card.className = "photo-thumb";
  const thumbHtml = p.src
    ? `<img src="${p.src}" alt="${p.name}" style="width:100%;height:70px;object-fit:cover;border-radius:3px;display:block;margin-bottom:4px;" />`
    : `<div class="thumb-placeholder">Foto ${idx + 1}</div>`;
  card.innerHTML = `${thumbHtml}<small>${p.name}</small>`;
  card.addEventListener("click", () => showPhoto(idx));
  photoGrid?.appendChild(card);
});

function showPhoto(idx) {
  currentPhotoIndex = (idx + photos.length) % photos.length;
  const p = photos[currentPhotoIndex];
  photoGrid?.classList.add("hidden");
  photoViewer?.classList.remove("hidden");
  if (photoTitle) photoTitle.textContent = p.name;

  if (photoFrame) {
    photoFrame.innerHTML = p.src
      ? `<img src="${p.src}" alt="${p.name}" style="max-width:100%;max-height:100%;border-radius:4px;object-fit:contain;" />`
      : `<span id="photo-placeholder-text">${p.name} — ${p.caption}</span>`;
  }

  if (photoCounter) photoCounter.textContent = `${currentPhotoIndex + 1} / ${photos.length}`;
}

document.getElementById("back-to-grid-btn")?.addEventListener("click", () => {
  photoViewer?.classList.add("hidden");
  photoGrid?.classList.remove("hidden");
  if (photoTitle) photoTitle.textContent = "Fotos";
});
document.getElementById("prev-photo-btn")?.addEventListener("click", () => showPhoto(currentPhotoIndex - 1));
document.getElementById("next-photo-btn")?.addEventListener("click", () => showPhoto(currentPhotoIndex + 1));

/* ==================== 5. NOTA DE VOZ Y MAPA ==================== */
const waveform = document.getElementById("waveform");
const bars = [];
if (waveform) {
  for (let i = 0; i < 24; i++) {
    const bar = document.createElement("div");
    bar.className = "wave-bar";
    bar.style.height = 8 + Math.random() * 22 + "px";
    waveform.appendChild(bar);
    bars.push(bar);
  }
}

const playVoiceBtn = document.getElementById("play-voice-btn");
const voiceTime = document.getElementById("voice-time");

function formatAudioTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

if (voiceAudio) {
  voiceAudio.addEventListener("loadedmetadata", () => {
    if (voiceTime) voiceTime.textContent = `0:00 / ${formatAudioTime(voiceAudio.duration)}`;
  });

  voiceAudio.addEventListener("timeupdate", () => {
    const dur = voiceAudio.duration || 1;
    const ratio = voiceAudio.currentTime / dur;
    if (voiceTime) {
      voiceTime.textContent = `${formatAudioTime(voiceAudio.currentTime)} / ${formatAudioTime(voiceAudio.duration)}`;
    }
    bars.forEach((b, i) => {
      const active = i < ratio * bars.length;
      b.classList.toggle("active", active);
      b.style.height = voiceAudio.paused
        ? 8 + ((i * 5) % 16) + "px"
        : 6 + Math.random() * 26 + "px";
    });
  });

  voiceAudio.addEventListener("play", () => {
    if (playVoiceBtn) playVoiceBtn.textContent = "❚❚";
    stopYouTube();
  });

  voiceAudio.addEventListener("pause", () => {
    if (playVoiceBtn) playVoiceBtn.textContent = "▶";
  });

  voiceAudio.addEventListener("ended", () => {
    if (playVoiceBtn) playVoiceBtn.textContent = "▶";
    bars.forEach((b) => b.classList.remove("active"));
  });

  playVoiceBtn?.addEventListener("click", () => {
    if (voiceAudio.paused) {
      voiceAudio.play().catch(() => {});
    } else {
      voiceAudio.pause();
    }
  });
}

document.getElementById("map-pin-btn")?.addEventListener("click", () => {
  document.getElementById("map-card")?.classList.toggle("hidden");
});