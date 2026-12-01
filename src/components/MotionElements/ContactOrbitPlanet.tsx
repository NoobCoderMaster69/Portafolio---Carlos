import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Project } from '../../data/projects';
import { useTheme } from '../../context/ThemeContext';
import styles from './ContactOrbitPlanet.module.css';

interface ContactOrbitPlanetProps {
  projects: Project[];
  onSelectProject?: (project: Project) => void;
}

interface OrbitItem {
  project: Project;
  orbitIndex: 0 | 1;
  baseAngle: number;
}

const ORBIT_RADII = [2.05, 2.38] as const;

export default function ContactOrbitPlanet({ projects, onSelectProject }: ContactOrbitPlanetProps) {
  const { theme } = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isHoveringCardRef = useRef(false);
  const materialsRef = useRef<{
    pMat: THREE.PointsMaterial;
    wireMat: THREE.MeshBasicMaterial;
    octMat: THREE.MeshBasicMaterial;
  } | null>(null);

  // Select 10 varied projects across the catalog so thumbnails don't repeat
  const orbitItems = useMemo<OrbitItem[]>(() => {
    if (projects.length === 0) return [];
    const targetCount = Math.min(10, projects.length);
    const step = projects.length / targetCount;
    const selected: Project[] = [];
    for (let i = 0; i < targetCount; i++) {
      selected.push(projects[Math.floor(i * step)]);
    }

    const ring0Count = Math.ceil(selected.length / 2);
    const ring1Count = selected.length - ring0Count;

    return selected.map((project, idx) => {
      const orbitIndex: 0 | 1 = idx < ring0Count ? 0 : 1;
      const posInRing = orbitIndex === 0 ? idx : idx - ring0Count;
      const countInRing = orbitIndex === 0 ? ring0Count : ring1Count;
      const baseAngle = (posInRing / Math.max(1, countInRing)) * Math.PI * 2;
      return { project, orbitIndex, baseAngle };
    });
  }, [projects]);

  useEffect(() => {
    const host = canvasHostRef.current;
    const wrapper = wrapperRef.current;
    if (!host || !wrapper) return;

    const width = host.clientWidth || 420;
    const height = host.clientHeight || 410;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.z = width / height < 1.15 ? 7.3 : 6.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    // Core planet — same aesthetic as Hero ThreeScene
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      wireframe: true,
      transparent: true,
      opacity: 0.38,
    });
    const glassMat = new THREE.MeshPhongMaterial({
      color: 0xff6b00,
      transparent: true,
      opacity: 0.1,
      shininess: 95,
      specular: new THREE.Color(0xffaa40),
    });

    const icosGeo = new THREE.IcosahedronGeometry(1.12, 1);
    const icos = new THREE.Mesh(icosGeo, glassMat);
    const icosWire = new THREE.Mesh(icosGeo, wireMat);
    scene.add(icos);
    scene.add(icosWire);

    const octGeo = new THREE.OctahedronGeometry(0.62, 0);
    const octMat = new THREE.MeshBasicMaterial({
      color: 0xff6b00,
      wireframe: true,
      transparent: true,
      opacity: 0.58,
    });
    const oct = new THREE.Mesh(octGeo, octMat);
    scene.add(oct);

    // Parent group that gently reacts to cursor movement
    const orbitSystem = new THREE.Group();
    scene.add(orbitSystem);

    // Orbit 0 (Blue tilted ring)
    const ring0TiltZ = new THREE.Group();
    ring0TiltZ.rotation.z = 0.36;
    const ring0TiltX = new THREE.Group();
    ring0TiltX.rotation.x = 0.42;
    ring0TiltZ.add(ring0TiltX);
    orbitSystem.add(ring0TiltZ);

    const ring0Geo = new THREE.TorusGeometry(ORBIT_RADII[0], 0.013, 8, 96);
    const ring0Mat = new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.48 });
    const ring0Mesh = new THREE.Mesh(ring0Geo, ring0Mat);
    ring0Mesh.rotation.x = Math.PI / 2;
    ring0TiltX.add(ring0Mesh);

    // Orbit 1 (Orange counter-tilted ring)
    const ring1TiltZ = new THREE.Group();
    ring1TiltZ.rotation.z = -0.34;
    const ring1TiltX = new THREE.Group();
    ring1TiltX.rotation.x = -0.36;
    ring1TiltZ.add(ring1TiltX);
    orbitSystem.add(ring1TiltZ);

    const ring1Geo = new THREE.TorusGeometry(ORBIT_RADII[1], 0.01, 8, 96);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.38 });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1Mesh.rotation.x = Math.PI / 2;
    ring1TiltX.add(ring1Mesh);

    // Ambient particles
    const particleCount = 75;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2.6 + Math.random() * 1.1;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: theme === 'light' ? 0x2563eb : 0xffe0cc,
      size: 0.028,
      transparent: true,
      opacity: theme === 'light' ? 0.45 : 0.5,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    materialsRef.current = { pMat, wireMat, octMat };

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xff6b00, 0.38);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xff6b00, 2, 10);
    pointLight.position.set(3, 3, 3);
    scene.add(pointLight);
    const pointLight2 = new THREE.PointLight(0xff8c38, 1.5, 10);
    pointLight2.position.set(-3, -2, 2);
    scene.add(pointLight2);

    // Subtle mouse tracking
    const mouse = { x: 0, y: 0 };
    const targetRot = { x: 0, y: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      camera.aspect = w / h;
      camera.position.z = w / h < 1.15 ? 7.3 : 6.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(host);

    let frameId = 0;
    let lastTime = performance.now();
    let orbitAngle0 = 0;
    let orbitAngle1 = 0;
    let speedFactor = 1;
    const worldVec = new THREE.Vector3();
    const projectedVec = new THREE.Vector3();

    const animate = (now: number) => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const t = now * 0.001;

      // Gently slow down orbit when hovering a thumbnail for easier clicking
      const desiredSpeed = isHoveringCardRef.current ? 0.12 : 1;
      speedFactor += (desiredSpeed - speedFactor) * 0.08;
      orbitAngle0 += dt * 0.28 * speedFactor;
      orbitAngle1 -= dt * 0.22 * speedFactor;

      targetRot.x += (mouse.y * 0.25 - targetRot.x) * 0.05;
      targetRot.y += (mouse.x * 0.35 - targetRot.y) * 0.05;

      icos.rotation.y = t * 0.1 + targetRot.y;
      icos.rotation.x = Math.sin(t * 0.14) * 0.25 + targetRot.x;
      icosWire.rotation.y = icos.rotation.y;
      icosWire.rotation.x = icos.rotation.x;

      oct.rotation.y = -t * 0.2;
      oct.rotation.x = t * 0.14;

      orbitSystem.rotation.x = targetRot.x * 0.45;
      orbitSystem.rotation.y = targetRot.y * 0.45;
      particles.rotation.y = t * 0.025;

      orbitSystem.updateMatrixWorld(true);
      renderer.render(scene, camera);

      const boxW = wrapper.clientWidth;
      const boxH = wrapper.clientHeight;

      // Project each thumbnail onto its exact 3D ring coordinate
      orbitItems.forEach((item, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        const radius = ORBIT_RADII[item.orbitIndex];
        const angle = item.baseAngle + (item.orbitIndex === 0 ? orbitAngle0 : orbitAngle1);
        worldVec.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);

        const ringGroup = item.orbitIndex === 0 ? ring0TiltX : ring1TiltX;
        ringGroup.localToWorld(worldVec);

        const worldZ = worldVec.z;
        projectedVec.copy(worldVec).project(camera);

        const px = projectedVec.x * 0.5 * boxW;
        const py = -projectedVec.y * 0.5 * boxH;

        const depthNorm = Math.max(-1, Math.min(1, worldZ / radius));
        const scale = 0.86 + depthNorm * 0.22;
        const opacity = depthNorm < 0 ? 0.52 + (depthNorm + 1) * 0.38 : 0.9 + depthNorm * 0.1;
        const zIndex = worldZ < -0.1 ? Math.round(4 + (depthNorm + 1) * 3) : Math.round(20 + depthNorm * 10);

        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      });
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', handleMouseMove);
      resizeObserver.disconnect();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      icosGeo.dispose();
      wireMat.dispose();
      glassMat.dispose();
      octGeo.dispose();
      octMat.dispose();
      ring0Geo.dispose();
      ring0Mat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      pGeo.dispose();
      pMat.dispose();
      materialsRef.current = null;
      renderer.dispose();
    };
  }, [orbitItems]);

  useEffect(() => {
    const mats = materialsRef.current;
    if (!mats) return;
    if (theme === 'light') {
      mats.pMat.color.setHex(0x2563eb);
      mats.pMat.opacity = 0.45;
      mats.wireMat.opacity = 0.48;
      mats.octMat.opacity = 0.68;
    } else {
      mats.pMat.color.setHex(0xffe0cc);
      mats.pMat.opacity = 0.5;
      mats.wireMat.opacity = 0.38;
      mats.octMat.opacity = 0.58;
    }
  }, [theme]);

  return (
    <div ref={wrapperRef} className={styles.wrapper} aria-label="Planeta 3D con miniaturas de proyectos en órbita">
      <div className={styles.ambientGlow} />
      <div ref={canvasHostRef} className={styles.canvasHost} />

      <div className={styles.orbitLayer}>
        {orbitItems.map((item, idx) => (
          <button
            key={item.project.id}
            ref={el => {
              cardRefs.current[idx] = el;
            }}
            type="button"
            className={`${styles.orbitCard} ${item.orbitIndex === 0 ? styles.orbitBlue : styles.orbitOrange}`}
            onMouseEnter={() => {
              isHoveringCardRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveringCardRef.current = false;
            }}
            onClick={() => onSelectProject?.(item.project)}
            title={`${item.project.title}${item.project.client ? ` — ${item.project.client}` : ''}`}
          >
            <img
              src={item.project.thumbnail}
              alt={item.project.title}
              className={styles.thumbImg}
              loading="lazy"
            />
            <span className={styles.thumbLabel}>{item.project.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
