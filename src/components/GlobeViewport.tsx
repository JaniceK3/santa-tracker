import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  computeFlightTelemetry,
  FLIGHT_STOPS,
  FlightStop,
  getSplineRoutePoints,
  GLOBE_RADIUS,
  latLngToVector3,
} from '../data/flightRoute';
import {
  createGlobeTextures,
  fetchSatelliteLayerTexture,
} from '../utils/globeTextures';
import { buildSantaSleighGroup } from '../utils/sleighBuilder';

export type CameraMode = 'follow' | 'free' | 'north-pole';

export interface FlyToTarget {
  lat: number;
  lng: number;
  nonce: number;
}

interface GlobeViewportProps {
  isFlightActive: boolean;
  flightProgress: number;
  cameraMode: CameraMode;
  flyToTarget: FlyToTarget | null;
  selectedStopId: string | null;
  onSelectStop: (stop: FlightStop) => void;
  onUserOrbitStart: () => void;
}

// Pre-allocated math helpers (zero per-frame GC allocations)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vUp = new THREE.Vector3();
const _vRight = new THREE.Vector3();
const _m4 = new THREE.Matrix4();
const _bankQuat = new THREE.Quaternion();
const _forwardAxis = new THREE.Vector3(0, 0, 1);
const _desiredCamPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function GlobeViewport({
  isFlightActive,
  flightProgress,
  cameraMode,
  flyToTarget,
  selectedStopId,
  onSelectStop,
  onUserOrbitStart,
}: GlobeViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const stateRef = useRef({
    isFlightActive,
    flightProgress,
    cameraMode,
    selectedStopId,
    onSelectStop,
    onUserOrbitStart,
  });
  stateRef.current = {
    isFlightActive,
    flightProgress,
    cameraMode,
    selectedStopId,
    onSelectStop,
    onUserOrbitStart,
  };

  const flyTargetVecRef = useRef<THREE.Vector3 | null>(null);
  const lastFlyNonceRef = useRef<number>(-1);

  useEffect(() => {
    if (flyToTarget && flyToTarget.nonce !== lastFlyNonceRef.current) {
      lastFlyNonceRef.current = flyToTarget.nonce;
      flyTargetVecRef.current = latLngToVector3(flyToTarget.lat, flyToTarget.lng, 4.65);
    }
  }, [flyToTarget]);

  useEffect(() => {
    if (cameraMode === 'north-pole') {
      flyTargetVecRef.current = latLngToVector3(68, 18, 4.65);
    } else if (cameraMode === 'follow' && stateRef.current.isFlightActive) {
      flyTargetVecRef.current = null;
    }
  }, [cameraMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('3D Globe view could not initialize WebGL on this device.');
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b16);
    scene.fog = new THREE.FogExp2(0x060b16, 0.028);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.copy(latLngToVector3(24, 148, 4.95));

    // Studio environment reflections for metallic sleigh trim & beacons
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Solar & Twilight Lighting Rig
    const sunDir = new THREE.Vector3(6.5, 3.2, 5.2).normalize();
    const hemiLight = new THREE.HemisphereLight(0x88b4ff, 0x161b2e, 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
    keyLight.position.copy(sunDir).multiplyScalar(10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4b7be5, 0.75);
    rimLight.position.copy(sunDir).multiplyScalar(-8);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.75;
    controls.maxDistance = 8.4;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.85;

    const handleControlStart = () => {
      flyTargetVecRef.current = null;
      if (stateRef.current.cameraMode !== 'free') {
        stateRef.current.onUserOrbitStart();
      }
    };
    controls.addEventListener('start', handleControlStart);

    // Procedural fallback textures + async NASA satellite texture upgrade
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const textures = createGlobeTextures(maxAnisotropy);
    let satelliteDayTex: THREE.Texture | null = null;
    let satelliteLightsTex: THREE.Texture | null = null;

    // 1. Realistic Earth Globe Sphere with Solar Terminator Night-Lights Shader
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 84, 56);
    const earthMat = new THREE.MeshStandardMaterial({
      map: textures.albedoMap,
      bumpMap: textures.bumpMap,
      bumpScale: 0.032,
      roughnessMap: textures.roughnessMap,
      roughness: 0.88,
      metalness: 0.06,
      emissiveMap: textures.emissiveMap,
      emissive: new THREE.Color(0xffc966),
      emissiveIntensity: 1.55,
    });

    earthMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSunDir = { value: sunDir };
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vWorldNormalTerm;`
        )
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>
           vWorldNormalTerm = normalize(mat3(modelMatrix) * objectNormal);`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform vec3 uSunDir;
           varying vec3 vWorldNormalTerm;`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           float sunDot = dot(normalize(vWorldNormalTerm), normalize(uSunDir));
           float nightMask = smoothstep(0.18, -0.22, sunDot);
           float twilightBand = exp(-pow(sunDot * 5.0, 2.0));
           totalEmissiveRadiance *= (0.18 + 1.15 * nightMask);
           totalEmissiveRadiance += vec3(0.45, 0.22, 0.06) * twilightBand * 0.25;`
        );
    };

    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    // Fetch live NASA Blue Marble & VIIRS City Lights via backend proxy (/api/earth-texture)
    const satAbort = new AbortController();
    void (async () => {
      const [dayTex, lightsTex] = await Promise.all([
        fetchSatelliteLayerTexture('day', maxAnisotropy, satAbort.signal),
        fetchSatelliteLayerTexture('lights', maxAnisotropy, satAbort.signal),
      ]);
      if (satAbort.signal.aborted) {
        dayTex?.dispose();
        lightsTex?.dispose();
        return;
      }
      if (dayTex) {
        satelliteDayTex = dayTex;
        earthMat.map = dayTex;
        earthMat.needsUpdate = true;
      }
      if (lightsTex) {
        satelliteLightsTex = lightsTex;
        earthMat.emissiveMap = lightsTex;
        earthMat.emissiveIntensity = 1.75;
        earthMat.needsUpdate = true;
      }
    })();

    // 2. Drifting Semi-Transparent Cloud Sphere
    const cloudGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.011, 64, 42);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: textures.cloudMap,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      roughness: 0.95,
      metalness: 0.0,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    scene.add(cloudMesh);

    // 3. Atmospheric Twilight Rim Glow Shell
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.068, 56, 40);
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uInnerColor: { value: new THREE.Color(0x4b86f0) },
        uWarmRim: { value: new THREE.Color(0xf5b942) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        uniform vec3 uInnerColor;
        uniform vec3 uWarmRim;
        void main() {
          float rim = pow(clamp(0.68 - dot(-vNormal, vViewDir), 0.0, 1.0), 2.8);
          vec3 col = mix(uInnerColor, uWarmRim, 0.24);
          gl_FragColor = vec4(col, rim * 0.56);
        }
      `,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    // 4. Instanced 3D Starfield
    const starCount = 900;
    const starGeo = new THREE.OctahedronGeometry(0.021, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const starDummy = new THREE.Object3D();
    const starColor = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const dist = 19 + Math.random() * 25;
      starDummy.position.set(
        dist * Math.sin(phi) * Math.cos(theta),
        dist * Math.cos(phi),
        dist * Math.sin(phi) * Math.sin(theta)
      );
      starDummy.scale.setScalar(0.45 + Math.random() * 1.35);
      starDummy.updateMatrix();
      starsMesh.setMatrixAt(i, starDummy.matrix);

      if (i % 4 === 0) starColor.setHex(0xffe1a8);
      else if (i % 5 === 0) starColor.setHex(0xb8d4ff);
      else starColor.setHex(0xf4f6fc);
      starsMesh.setColorAt(i, starColor);
    }
    starsMesh.instanceMatrix.needsUpdate = true;
    if (starsMesh.instanceColor) starsMesh.instanceColor.needsUpdate = true;
    starsMesh.computeBoundingSphere();
    scene.add(starsMesh);

    // 5. Smooth Continuous Curved Spline Route & Golden Wake Trail
    const { points: routePoints, progresses: routeProgresses } = getSplineRoutePoints();

    const fullRouteGeo = new THREE.BufferGeometry().setFromPoints(routePoints);
    const fullRouteMat = new THREE.LineDashedMaterial({
      color: 0x7cb0ff,
      dashSize: 0.055,
      gapSize: 0.045,
      transparent: true,
      opacity: 0.3,
    });
    const fullRouteLine = new THREE.Line(fullRouteGeo, fullRouteMat);
    fullRouteLine.computeLineDistances();
    scene.add(fullRouteLine);

    // Smooth glowing trailing ribbon behind Santa (fixed 160-point sliding wake along the spline)
    const WAKE_LENGTH = 160;
    const wakePositions = new Float32Array(WAKE_LENGTH * 3);
    const wakeColors = new Float32Array(WAKE_LENGTH * 3);
    const wakeGeo = new THREE.BufferGeometry();
    wakeGeo.setAttribute('position', new THREE.BufferAttribute(wakePositions, 3));
    wakeGeo.setAttribute('color', new THREE.BufferAttribute(wakeColors, 3));
    const wakeMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const wakeLine = new THREE.Line(wakeGeo, wakeMat);
    wakeLine.frustumCulled = false;
    scene.add(wakeLine);

    // Stardust sparkle particles drifting off Santa's sleigh
    const SPARK_COUNT = 72;
    const sparkPositions = new Float32Array(SPARK_COUNT * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.045,
      map: textures.glowTexture,
      color: 0xffd778,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.frustumCulled = false;
    scene.add(sparkPoints);

    // 6. Interactive City Beacons (Dedicated Raycast Layer 1)
    const beaconGroup = new THREE.Group();
    scene.add(beaconGroup);

    const beaconBaseGeo = new THREE.SphereGeometry(0.02, 12, 10);
    const beaconHitGeo = new THREE.SphereGeometry(0.075, 8, 8);
    const beaconHitMat = new THREE.MeshBasicMaterial({ visible: false });

    const beaconEntries: Array<{
      stop: FlightStop;
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      hitMesh: THREE.Mesh;
      halo: THREE.Sprite;
    }> = [];

    FLIGHT_STOPS.forEach((stop) => {
      const pos = latLngToVector3(stop.lat, stop.lng, GLOBE_RADIUS + 0.015);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffd175,
        emissive: 0xf5b942,
        emissiveIntensity: 1.2,
        roughness: 0.25,
        metalness: 0.5,
      });

      const mesh = new THREE.Mesh(beaconBaseGeo, mat);
      mesh.position.copy(pos);
      beaconGroup.add(mesh);

      const haloMat = new THREE.SpriteMaterial({
        map: textures.glowTexture,
        color: 0xf5b942,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.copy(pos);
      halo.scale.set(0.11, 0.11, 1);
      beaconGroup.add(halo);

      const hitMesh = new THREE.Mesh(beaconHitGeo, beaconHitMat);
      hitMesh.position.copy(pos);
      hitMesh.layers.set(1);
      hitMesh.userData.stop = stop;
      beaconGroup.add(hitMesh);

      beaconEntries.push({ stop, mesh, mat, hitMesh, halo });
    });

    // 7. Composite 3D Santa Sleigh & Reindeer Group
    const sleigh = buildSantaSleighGroup(textures.glowTexture);
    scene.add(sleigh.group);

    // Raycaster on Layer 1
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const hitMeshes = beaconEntries.map((b) => b.hitMesh);

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const stop = hits[0].object.userData.stop as FlightStop | undefined;
        if (stop) {
          flyTargetVecRef.current = latLngToVector3(stop.lat, stop.lng, 4.25);
          stateRef.current.onSelectStop(stop);
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D Globe WebGL context was interrupted. Attempting recovery...');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let currentBankRad = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const totalRouteSamples = routePoints.length - 1;

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const {
        isFlightActive: flightActive,
        flightProgress: progress,
        cameraMode: camMode,
        selectedStopId: selId,
      } = stateRef.current;

      // Subtle cloud & starfield drift
      cloudMesh.rotation.y = elapsed * 0.008;
      starsMesh.rotation.y = elapsed * 0.004;

      // Update Sleigh Position, Smooth Heading & Dynamic Roll Banking
      const activeProgress = flightActive ? progress : 0;
      const telemetry = computeFlightTelemetry(activeProgress);

      currentBankRad = THREE.MathUtils.damp(currentBankRad, telemetry.bankRad, 4.5, delta);

      sleigh.group.position.copy(telemetry.position);
      _vUp.copy(telemetry.position).normalize();
      _vB.copy(telemetry.tangent).normalize();
      _vRight.crossVectors(_vUp, _vB).normalize();
      _vB.crossVectors(_vRight, _vUp).normalize();
      _m4.makeBasis(_vRight, _vUp, _vB);
      sleigh.group.quaternion.setFromRotationMatrix(_m4);
      _bankQuat.setFromAxisAngle(_forwardAxis, currentBankRad);
      sleigh.group.quaternion.multiply(_bankQuat);

      // Update glowing fading wake trail & stardust particles behind sleigh
      const headSampleFloat = activeProgress * totalRouteSamples;
      const posAttr = wakeGeo.getAttribute('position') as THREE.BufferAttribute;
      const colAttr = wakeGeo.getAttribute('color') as THREE.BufferAttribute;

      for (let i = 0; i < WAKE_LENGTH; i++) {
        const backOffset = (WAKE_LENGTH - 1 - i) * 1.1;
        const sampleIdx =
          ((Math.floor(headSampleFloat - backOffset) % totalRouteSamples) + totalRouteSamples) %
          totalRouteSamples;
        const pt = i === WAKE_LENGTH - 1 ? telemetry.position : routePoints[sampleIdx];
        posAttr.setXYZ(i, pt.x, pt.y, pt.z);

        const fade = Math.pow(i / (WAKE_LENGTH - 1), 1.8);
        colAttr.setXYZ(i, 0.98 * fade, 0.74 * fade, 0.28 * fade);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      const sparkPosAttr = sparkGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const backSteps = (i / SPARK_COUNT) * 65;
        const sampleIdx =
          ((Math.floor(headSampleFloat - backSteps) % totalRouteSamples) + totalRouteSamples) %
          totalRouteSamples;
        const pt = routePoints[sampleIdx];
        const jitter = Math.sin(elapsed * 3.5 + i * 1.7) * 0.018 * (i / SPARK_COUNT);
        const jitterY = Math.cos(elapsed * 2.9 + i * 2.3) * 0.018 * (i / SPARK_COUNT);
        sparkPosAttr.setXYZ(i, pt.x + jitter, pt.y + jitterY, pt.z - jitter);
      }
      sparkPosAttr.needsUpdate = true;

      // Style city beacons
      for (let i = 0; i < beaconEntries.length; i++) {
        const entry = beaconEntries[i];
        const isSelected = entry.stop.id === selId;
        const circularDelta = (activeProgress - entry.stop.progress + 1) % 1;
        const isRecentlyVisited = circularDelta < 0.35;

        if (isSelected) {
          entry.mat.color.setHex(0xffffff);
          entry.mat.emissive.setHex(0xef4444);
          entry.mat.emissiveIntensity = 2.0;
          entry.mesh.scale.setScalar(1.65);
          entry.halo.scale.set(0.22, 0.22, 1);
          entry.halo.material.color.setHex(0xff7272);
          entry.halo.material.opacity = 0.9;
        } else if (isRecentlyVisited) {
          entry.mat.color.setHex(0xffe39e);
          entry.mat.emissive.setHex(0xf5b942);
          entry.mat.emissiveIntensity = 1.6;
          entry.mesh.scale.setScalar(1.15);
          entry.halo.scale.set(0.14, 0.14, 1);
          entry.halo.material.color.setHex(0xf5b942);
          entry.halo.material.opacity = 0.72;
        } else {
          entry.mat.color.setHex(0x9ab8ee);
          entry.mat.emissive.setHex(0x5282e8);
          entry.mat.emissiveIntensity = 0.85;
          entry.mesh.scale.setScalar(0.88);
          entry.halo.scale.set(0.09, 0.09, 1);
          entry.halo.material.color.setHex(0x7ca7f5);
          entry.halo.material.opacity = 0.35;
        }
      }

      // Smooth Exponential Camera Choreography
      if (flyTargetVecRef.current) {
        const target = flyTargetVecRef.current;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, target.x, 4.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, target.y, 4.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, target.z, 4.2, delta);

        if (camera.position.distanceTo(target) < 0.03) {
          flyTargetVecRef.current = null;
        }
      } else if (camMode === 'follow' && flightActive) {
        const camDist = THREE.MathUtils.clamp(camera.position.length(), 3.9, 5.6);
        _vA.copy(telemetry.position).normalize();
        _desiredCamPos
          .copy(_vA)
          .multiplyScalar(camDist)
          .addScaledVector(telemetry.tangent, -0.58);
        _desiredCamPos.normalize().multiplyScalar(camDist);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 2.8, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 2.8, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 2.8, delta);
      }

      // Keep routeProgresses referenced cleanly
      void routeProgresses;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      satAbort.abort();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleControlStart);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      fullRouteGeo.dispose();
      fullRouteMat.dispose();
      wakeGeo.dispose();
      wakeMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      beaconBaseGeo.dispose();
      beaconHitGeo.dispose();
      beaconHitMat.dispose();
      beaconEntries.forEach((b) => {
        b.mat.dispose();
        b.halo.material.dispose();
      });
      textures.dispose();
      satelliteDayTex?.dispose();
      satelliteLightsTex?.dispose();
      sleigh.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#060B16]">
      <div ref={containerRef} className="w-full h-full" />
      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#060B16]/95 p-6 text-center z-20">
          <div className="max-w-md rounded-xl border border-sky-300/20 bg-[#0A1120] p-6">
            <h2 className="font-display text-xl font-semibold text-amber-100">
              3D Globe Notice
            </h2>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
