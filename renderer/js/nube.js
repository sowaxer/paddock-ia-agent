// WebGL layer of the cloud: a fixed canvas behind the consoles that follows the board's pan and zoom.
// The vault can be switched live (poner) without rebuilding the canvas.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { crearColumna } from './cerebro3d.js';
import { crearLineas3d } from './lineas3d.js';
import { NUBE } from './geometria.js';

const MEDIO_ALTO = 1.75; // half the column height, in scene units

export function crearNube({ lienzo, quieto }) {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  render.toneMapping = THREE.ACESFilmicToneMapping; render.toneMappingExposure = 1.15; // HDR: highlights roll off like film instead of clipping to a white blob
  render.setClearColor(0x000000, 1); // black: the canvas blends with 'screen' so the grid shows through
  const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(29, 1, 0.1, 100);
  const uT = { value: 0 }, uPx = { value: 1 }, uRes = { value: new THREE.Vector2(1, 1) };
  const U = { t: uT, px: uPx, res: uRes, mouse: { value: new THREE.Vector2(-9999, -9999) }, hov: { value: 0 }, onda: { value: -1 } };
  let raton = null, hovMeta = 0, ondaT0 = -1, inclX = 0, inclY = 0;
  const comp = new EffectComposer(render, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  comp.addPass(new RenderPass(escena, camara));
  const lineas = crearLineas3d({ quieto });   // the energy lines, drawn over the core with the same bloom and tone mapping
  const pasoLineas = new RenderPass(lineas.escena, lineas.camara); pasoLineas.clear = false; comp.addPass(pasoLineas);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.5, 0.45));
  comp.addPass(new OutputPass());
  let centro = null, ancho = 1, alto = 1, dpr = 1, vista = { ox: 0, oy: 0, z: 1 };
  const v3 = new THREE.Vector3();

  function liberar(obj) {
    obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }
  function poner(cerebro) {
    if (centro) { escena.remove(centro.grupo); liberar(centro.grupo); centro = null; }
    if (cerebro && cerebro.notas.length) { centro = crearColumna(cerebro, U); escena.add(centro.grupo); }
    pedir();
  }
  function medir() {
    const r = lienzo.getBoundingClientRect(); ancho = Math.max(1, r.width); alto = Math.max(1, r.height);
    dpr = Math.min(Math.max(devicePixelRatio || 1, 1.5), ancho * alto > 1.3e6 ? 1.5 : 2); // at least 1.5x (supersampling: smooth lines and dots), capped for integrated GPUs
    render.setPixelRatio(dpr); render.setSize(ancho, alto, false); comp.setPixelRatio(dpr); comp.setSize(ancho, alto);
    camara.aspect = ancho / alto; uRes.value.set(ancho * dpr, alto * dpr);
    encuadrar();
  }
  // The column is NUBE.h world px tall; on screen NUBE.h * zoom, centered where world 0,0 falls.
  function encuadrar() {
    const k = (NUBE.h * vista.z) / (2 * MEDIO_ALTO);
    const dist = alto / (2 * Math.tan((camara.fov * Math.PI) / 360) * k);
    camara.near = dist * 0.05; camara.far = dist * 20;
    camara.position.set(0, 0.04, 1).normalize().multiplyScalar(dist);
    camara.lookAt(0, 0, 0);
    camara.setViewOffset(ancho, alto, ancho / 2 - vista.ox, alto / 2 - vista.oy, ancho, alto);
    camara.updateProjectionMatrix(); camara.updateMatrixWorld();
    uPx.value = dpr * Math.min(2.2, (NUBE.h * vista.z) / 558);
  }

  const t0 = performance.now(); let pendiente = false, visible = true;
  function cuadro(ahora) {
    pendiente = false;
    const t = quieto ? 6 : (ahora - t0) / 1000;
    uT.value = 8 + t;
    // pointer: ease the hover amount, tilt toward the cursor; shockwave runs 0→1 over 1.6 s after a click
    const h = U.hov.value + (hovMeta - U.hov.value) * 0.08; U.hov.value = Math.abs(h - hovMeta) < 0.002 ? hovMeta : h;
    const tx = raton && !quieto ? (raton[1] / alto - 0.5) * 0.25 : 0, ty = raton && !quieto ? (raton[0] / ancho - 0.5) * 0.35 : 0;
    inclX += (tx - inclX) * 0.05; inclY += (ty - inclY) * 0.05;
    U.onda.value = ondaT0 < 0 ? -1 : (ahora - ondaT0) / 1600; if (U.onda.value > 1) { U.onda.value = -1; ondaT0 = -1; }
    lineas.actualizar(vista.ox, vista.oy, vista.z, ancho, alto, 8 + t);
    if (centro) { centro.grupo.rotation.set(inclX, centro.giroBase + t * 0.45 + inclY, 0); centro.grupo.updateMatrixWorld(); }
    comp.render();
    const moviendo = Math.abs(U.hov.value - hovMeta) > 0 || ondaT0 >= 0 || Math.abs(inclX - tx) > 0.001 || Math.abs(inclY - ty) > 0.001;
    if ((!quieto || moviendo) && visible && (centro || lineas.cuantas())) pedir();
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(cuadro); } }
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) pedir(); });
  medir();
  new ResizeObserver(() => { const r = lienzo.getBoundingClientRect(); if (Math.abs(r.width - ancho) > 0.5 || Math.abs(r.height - alto) > 0.5) { medir(); pedir(); } }).observe(lienzo);

  return {
    poner,
    // Pointer over the board (canvas px), or null when it leaves: the column leans toward it and the strands bend to it.
    puntero(x, y) {
      raton = x == null ? null : [x, y]; hovMeta = raton ? 1 : 0;
      if (raton) U.mouse.value.set(x * dpr, (alto - y) * dpr);
      pedir();
    },
    // A shockwave of light from the core (on a click).
    pulso() { if (!quieto) { ondaT0 = performance.now(); pedir(); } },
    ponerVista(ox, oy, z) { vista = { ox, oy, z }; encuadrar(); pedir(); },
    // Canvas position of note i (for the automated tests and for anchoring cards), or null.
    posicionDe(i) {
      if (!centro || !centro.pos[i]) return null;
      v3.copy(centro.pos[i]).applyMatrix4(centro.grupo.matrixWorld).project(camara);
      return [(v3.x * 0.5 + 0.5) * ancho, (-v3.y * 0.5 + 0.5) * alto];
    },
    // Lights the notes in `indices` (red, bigger). Pass an empty set to turn everything off.
    encender(indices) {
      if (!centro) return;
      const a = centro.puntos.geometry.getAttribute('enc');
      for (let i = 0; i < a.count; i++) a.setX(i, indices.has(i) ? 1 : 0);
      a.needsUpdate = true; pedir();
    },
    // Position of note i in board (world) coordinates, or null.
    mundoDe(i) {
      const p = this.posicionDe(i); if (!p) return null;
      return [(p[0] - vista.ox) / vista.z, (p[1] - vista.oy) / vista.z]; // the world origin sits at (ox, oy) on the canvas
    },
    // Index of the note under the pointer (canvas coordinates), or null.
    notaEn(x, y) {
      if (!centro) return null;
      let mejor = null, dm = 10;
      centro.pos.forEach((p, i) => {
        v3.copy(p).applyMatrix4(centro.grupo.matrixWorld).project(camara);
        const d = Math.hypot((v3.x * 0.5 + 0.5) * ancho - x, (-v3.y * 0.5 + 0.5) * alto - y);
        if (d < dm) { dm = d; mejor = i; }
      });
      return mejor;
    },
  };
}
