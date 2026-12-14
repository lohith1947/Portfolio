import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useReducedMotion } from '../hooks/useMedia';
import { detectSoftwareGl, scheduleAfterDraw } from '../lib/webgl';

interface Portrait3DProps {
  src: string;
  alt: string;
}

export function Portrait3D({ src, alt }: Portrait3DProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const targetRef = useRef({ rx: 0, ry: 0, gx: 50, gy: 35, hover: false, boost: 0 });
  const visibleRef = useRef(true);

  /* Interactive 3D Three.js gyroscopic rig behind & around the portrait */
  useEffect(() => {
    const host = canvasHostRef.current;
    const stage = stageRef.current;
    if (!host || !stage || reduced) return;

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    io.observe(stage);

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(host.clientWidth, 260);
    const height = Math.max(host.clientHeight, 320);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0, 7.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    /* Procedural studio environment reflections */
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    /* Warm key + cool sky/ground fill + lime rim light */
    const hemi = new THREE.HemisphereLight(0xdff5e8, 0x161714, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.5);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8fb857, 1.25);
    rimLight.position.set(-5, -3, 3);
    scene.add(rimLight);

    /* Composite 6-part 3D gyroscopic telemetry rig */
    const rig = new THREE.Group();
    scene.add(rig);

    const disposables: Array<{ dispose: () => void }> = [];

    /* 1. Outer canted brushed titanium orbital ring */
    const outerRingGeo = new THREE.TorusGeometry(2.58, 0.032, 20, 96);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x2f332e,
      metalness: 0.88,
      roughness: 0.24,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.set(0.42, 0.25, 0.12);
    rig.add(outerRing);
    disposables.push(outerRingGeo, outerRingMat);

    /* 2. Inner lime-green energy halo ring */
    const innerRingGeo = new THREE.TorusGeometry(2.26, 0.018, 16, 88);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x8fb857,
      emissive: 0x8fb857,
      emissiveIntensity: 0.52,
      metalness: 0.35,
      roughness: 0.3,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.set(-0.55, 0.4, 0.35);
    rig.add(innerRing);
    disposables.push(innerRingGeo, innerRingMat);

    /* 3. Segmented sage equatorial radar arc */
    const arcGeo = new THREE.TorusGeometry(2.86, 0.014, 12, 64, Math.PI * 0.72);
    const arcMat = new THREE.MeshStandardMaterial({
      color: 0x6f8b81,
      emissive: 0x6f8b81,
      emissiveIntensity: 0.25,
      metalness: 0.65,
      roughness: 0.42,
    });
    const arcA = new THREE.Mesh(arcGeo, arcMat);
    arcA.rotation.set(1.05, -0.35, 0.5);
    const arcB = new THREE.Mesh(arcGeo, arcMat);
    arcB.rotation.set(1.05, -0.35, 0.5 + Math.PI);
    rig.add(arcA, arcB);
    disposables.push(arcGeo, arcMat);

    /* 4. Three orbiting octahedral satellite prisms */
    const satGeo = new THREE.OctahedronGeometry(0.11, 0);
    const satLimeMat = new THREE.MeshStandardMaterial({
      color: 0x8fb857,
      emissive: 0x8fb857,
      emissiveIntensity: 0.65,
      metalness: 0.2,
      roughness: 0.22,
    });
    const satSteelMat = new THREE.MeshStandardMaterial({
      color: 0xcfd6cc,
      metalness: 0.92,
      roughness: 0.16,
    });
    const satOrbit = new THREE.Group();
    const sat1 = new THREE.Mesh(satGeo, satLimeMat);
    const sat2 = new THREE.Mesh(satGeo, satSteelMat);
    const sat3 = new THREE.Mesh(satGeo, satLimeMat);
    sat2.scale.setScalar(0.78);
    sat3.scale.setScalar(0.66);
    satOrbit.add(sat1, sat2, sat3);
    rig.add(satOrbit);
    disposables.push(satGeo, satLimeMat, satSteelMat);

    /* 5. Recessed wireframe polyhedron aura behind portrait */
    const icoBase = new THREE.IcosahedronGeometry(2.08, 1);
    const icoEdges = new THREE.EdgesGeometry(icoBase);
    icoBase.dispose();
    const icoMat = new THREE.LineBasicMaterial({
      color: 0x6f8b81,
      transparent: true,
      opacity: 0.22,
    });
    const icoWire = new THREE.LineSegments(icoEdges, icoMat);
    icoWire.position.z = -1.2;
    rig.add(icoWire);
    disposables.push(icoEdges, icoMat);

    /* 6. Orbital micro-particles with procedural circular sprite */
    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 32;
    dotCanvas.height = 32;
    const dCtx = dotCanvas.getContext('2d');
    if (dCtx) {
      const grad = dCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.4, 'rgba(143,184,87,0.8)');
      grad.addColorStop(1, 'rgba(143,184,87,0)');
      dCtx.fillStyle = grad;
      dCtx.fillRect(0, 0, 32, 32);
    }
    const particleTex = new THREE.CanvasTexture(dotCanvas);
    particleTex.colorSpace = THREE.SRGBColorSpace;

    const P_COUNT = 38;
    const pPositions = new Float32Array(P_COUNT * 3);
    for (let i = 0; i < P_COUNT; i++) {
      const angle = (i / P_COUNT) * Math.PI * 2;
      const radius = 2.0 + (i % 5) * 0.24;
      const elevation = ((i % 7) - 3) * 0.42;
      pPositions[i * 3] = Math.cos(angle) * radius;
      pPositions[i * 3 + 1] = elevation;
      pPositions[i * 3 + 2] = Math.sin(angle) * radius - 0.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.16,
      map: particleTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rig.add(particles);
    disposables.push(pGeo, pMat, particleTex);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(host.clientWidth, 240);
      const h = Math.max(host.clientHeight, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(host);

    const clock = new THREE.Clock();
    let disposed = false;
    let rafId = 0;
    let timerId = 0;

    let smoothRx = 0;
    let smoothRy = 0;
    let smoothGx = 50;
    let smoothGy = 35;
    let orbitAngle = 0;

    const tick = () => {
      if (disposed) return;

      if (!visibleRef.current) {
        timerId = window.setTimeout(tick, 180);
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const t = targetRef.current;

      /* Decay click/hover spin boost smoothly */
      t.boost = THREE.MathUtils.damp(t.boost, 0, 2.4, delta);

      const speedMult = 1 + (t.hover ? 0.55 : 0) + t.boost;
      orbitAngle += delta * 0.65 * speedMult;

      smoothRx = THREE.MathUtils.damp(smoothRx, t.rx, 6.5, delta);
      smoothRy = THREE.MathUtils.damp(smoothRy, t.ry, 6.5, delta);
      smoothGx = THREE.MathUtils.damp(smoothGx, t.gx, 6.5, delta);
      smoothGy = THREE.MathUtils.damp(smoothGy, t.gy, 6.5, delta);

      /* Apply smooth 3D card tilt + specular light angle */
      if (cardRef.current) {
        const lift = t.hover ? -4 : 0;
        cardRef.current.style.transform = `perspective(1100px) rotateX(${smoothRx.toFixed(2)}deg) rotateY(${smoothRy.toFixed(2)}deg) translateY(${lift}px)`;
        cardRef.current.style.setProperty('--glare-x', `${smoothGx.toFixed(1)}%`);
        cardRef.current.style.setProperty('--glare-y', `${smoothGy.toFixed(1)}%`);
      }

      /* Drive 3D sculpture kinematics */
      rig.rotation.y = THREE.MathUtils.degToRad(smoothRy * 1.45) + Math.sin(elapsed * 0.45) * 0.08;
      rig.rotation.x = THREE.MathUtils.degToRad(smoothRx * 1.45) + Math.cos(elapsed * 0.38) * 0.06;

      outerRing.rotation.z = orbitAngle * 0.42;
      innerRing.rotation.z = -orbitAngle * 0.58;
      innerRing.rotation.x = -0.55 + Math.sin(elapsed * 0.5) * 0.14;

      arcA.rotation.z = 0.5 + orbitAngle * 0.34;
      arcB.rotation.z = 0.5 + Math.PI + orbitAngle * 0.34;

      icoWire.rotation.y = elapsed * 0.16;
      icoWire.rotation.x = elapsed * 0.11;

      /* Orbit satellites along tilted orbital paths */
      sat1.position.set(
        Math.cos(orbitAngle * 1.15) * 2.58,
        Math.sin(orbitAngle * 1.15) * 1.88,
        Math.sin(orbitAngle * 1.15) * 1.15
      );
      sat1.rotation.set(elapsed * 1.4, elapsed * 1.1, 0);

      sat2.position.set(
        Math.cos(-orbitAngle * 0.9 + 2.1) * 2.26,
        Math.sin(-orbitAngle * 0.9 + 2.1) * 1.55,
        Math.cos(-orbitAngle * 0.9 + 2.1) * 1.2
      );
      sat2.rotation.set(-elapsed * 1.2, elapsed * 1.5, 0);

      sat3.position.set(
        Math.cos(orbitAngle * 0.72 + 4.2) * 2.82,
        Math.cos(orbitAngle * 0.72 + 4.2) * 0.95,
        Math.sin(orbitAngle * 0.72 + 4.2) * 1.6
      );
      sat3.rotation.set(elapsed * 0.9, -elapsed * 1.3, 0);

      particles.rotation.y = orbitAngle * 0.22;
      particles.rotation.z = Math.sin(elapsed * 0.28) * 0.08;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      io.disconnect();
      resizeObserver.disconnect();
      envTarget.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reduced]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    targetRef.current.ry = (nx - 0.5) * 15;
    targetRef.current.rx = (0.5 - ny) * 13;
    targetRef.current.gx = nx * 100;
    targetRef.current.gy = ny * 100;
    targetRef.current.hover = true;
  };

  const onPointerLeave = () => {
    targetRef.current.rx = 0;
    targetRef.current.ry = 0;
    targetRef.current.gx = 50;
    targetRef.current.gy = 35;
    targetRef.current.hover = false;
  };

  const onPulseSpin = () => {
    if (reduced) return;
    targetRef.current.boost = Math.min(targetRef.current.boost + 3.2, 5.5);
  };

  return (
    <div
      ref={stageRef}
      className="portrait-stage"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={onPulseSpin}
    >
      <div ref={canvasHostRef} className="portrait-stage__webgl" aria-hidden="true" />
      <div className="portrait-stage__aura" aria-hidden="true" />

      <div ref={cardRef} className="hero__portrait-frame">
        <img
          src={src}
          alt={alt}
          width={900}
          height={900}
          fetchPriority="high"
        />
        <span className="portrait-stage__sheen" aria-hidden="true" />
      </div>

      <div className="portrait-stage__shadow" aria-hidden="true" />
    </div>
  );
}
