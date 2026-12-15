import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface WebGLCapabilities {
  supported: boolean;
  isSoftwareGl: boolean;
}

const SOFTWARE_RENDERER_RE = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i;

export function detectWebGLSupport(): WebGLCapabilities {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2', { antialias: false, alpha: true }) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', { antialias: false, alpha: true }) as WebGLRenderingContext | null);

    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }

    let isSoftwareGl = false;
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      const rendererName = String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? '');
      isSoftwareGl = SOFTWARE_RENDERER_RE.test(rendererName);
    }

    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();

    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export interface StudioContext {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  envTarget: THREE.WebGLRenderTarget;
  isSoftwareGl: boolean;
  resize: () => void;
  dispose: () => void;
}

export function createStudioContext(
  container: HTMLElement,
  options: {
    bgHex: number;
    fov?: number;
    cameraPosition?: [number, number, number];
    cameraTarget?: [number, number, number];
    isSoftwareGl: boolean;
  }
): StudioContext {
  const {
    bgHex,
    fov = 34,
    cameraPosition = [0, 0.35, 6.2],
    cameraTarget = [0, 0, 0],
    isSoftwareGl,
  } = options;

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.setClearColor(bgHex, 1);
  renderer.shadowMap.enabled = !isSoftwareGl;
  if (!isSoftwareGl) {
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgHex);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.92;
  roomEnv.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 40);
  camera.position.set(...cameraPosition);
  camera.lookAt(...cameraTarget);

  // Soft studio 3-point lighting calibrated for warm ivory surfaces + cobalt anodized metal
  const hemi = new THREE.HemisphereLight(0xfaf8f2, 0xc9c6bc, 0.72);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.55);
  keyLight.position.set(4.2, 5.4, 4.8);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd9e3ff, 0.75);
  rimLight.position.set(-4.6, 2.2, -3.4);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xf6f2e8, 0.48);
  fillLight.position.set(-2.5, -2.0, 3.8);
  scene.add(fillLight);

  const resize = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const dispose = () => {
    disposeObject(scene);
    envTarget.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return { renderer, scene, camera, envTarget, isSoftwareGl, resize, dispose };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const center = size / 2;
    const gradient = ctx.createRadialGradient(center, center, 4, center, center, center);
    gradient.addColorStop(0, 'rgba(23, 24, 21, 0.34)');
    gradient.addColorStop(0.38, 'rgba(23, 24, 21, 0.16)');
    gradient.addColorStop(0.72, 'rgba(23, 24, 21, 0.04)');
    gradient.addColorStop(1, 'rgba(23, 24, 21, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    for (const mat of materials) {
      for (const value of Object.values(mat)) {
        if (value && typeof value === 'object' && 'isTexture' in value) {
          (value as THREE.Texture).dispose();
        }
      }
      mat.dispose();
    }
  });
}

export function createPacedLoop(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  onFrame: (delta: number, elapsed: number) => void
): { start: () => void; stop: () => void } {
  let running = false;
  let rafId: number | null = null;
  let timerId: number | null = null;
  let lastTime = 0;
  let elapsed = 0;

  const scheduleNext = () => {
    if (!running) return;
    if (!isSoftwareGl) {
      rafId = window.requestAnimationFrame(step);
      return;
    }

    const gl = renderer.getContext();
    if ('fenceSync' in gl) {
      const gl2 = gl as WebGL2RenderingContext;
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (sync) {
        gl2.flush();
        const poll = () => {
          if (!running) {
            gl2.deleteSync(sync);
            return;
          }
          const status = gl2.clientWaitSync(sync, 0, 0);
          if (status === gl2.TIMEOUT_EXPIRED) {
            timerId = window.setTimeout(poll, 16);
          } else {
            gl2.deleteSync(sync);
            timerId = window.setTimeout(() => {
              if (running) rafId = window.requestAnimationFrame(step);
            }, 80);
          }
        };
        poll();
        return;
      }
    }

    timerId = window.setTimeout(() => {
      if (running) rafId = window.requestAnimationFrame(step);
    }, 96);
  };

  const step = (now: number) => {
    if (!running) return;
    const rawDelta = lastTime === 0 ? 1 / 60 : (now - lastTime) / 1000;
    lastTime = now;
    const delta = Math.min(Math.max(rawDelta, 0.001), 0.05);
    elapsed += delta;
    onFrame(delta, elapsed);
    scheduleNext();
  };

  return {
    start() {
      if (running) return;
      running = true;
      lastTime = 0;
      rafId = window.requestAnimationFrame(step);
    },
    stop() {
      running = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    },
  };
}
