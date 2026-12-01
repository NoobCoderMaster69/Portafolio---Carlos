import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';

interface ThreeSceneProps {
  className?: string;
}

export default function ThreeScene({ className }: ThreeSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const materialsRef = useRef<{
    pMat: THREE.PointsMaterial;
    wireMat: THREE.MeshBasicMaterial;
    octMat: THREE.MeshBasicMaterial;
  } | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // Scene setup
    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    camera.position.z = 5;

    // Materials - Flag Blue & Warm Orange
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const glassMat = new THREE.MeshPhongMaterial({
      color: 0xff6b00,
      transparent: true,
      opacity: 0.08,
      shininess: 90,
      specular: new THREE.Color(0xffaa40),
    });

    // Icosahedron — main orb
    const icosGeo  = new THREE.IcosahedronGeometry(1.6, 1);
    const icos     = new THREE.Mesh(icosGeo, glassMat);
    const icosWire = new THREE.Mesh(icosGeo, wireMat);
    scene.add(icos);
    scene.add(icosWire);

    // Inner octahedron - Creative Orange
    const octGeo  = new THREE.OctahedronGeometry(0.9, 0);
    const octMat  = new THREE.MeshBasicMaterial({ color: 0xff6b00, wireframe: true, transparent: true, opacity: 0.55 });
    const oct     = new THREE.Mesh(octGeo, octMat);
    scene.add(oct);

    // Outer ring - Royal Blue
    const ringGeo = new THREE.TorusGeometry(2.4, 0.015, 8, 80);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x1d4ed8, transparent: true, opacity: 0.45 });
    const ring    = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    scene.add(ring);

    // Second ring - Bright Orange
    const ring2Geo = new THREE.TorusGeometry(2.8, 0.01, 8, 80);
    const ring2    = new THREE.Mesh(ring2Geo, new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.35 }));
    ring2.rotation.x = -Math.PI / 5;
    ring2.rotation.y = Math.PI / 4;
    scene.add(ring2);

    // Floating particles
    const particleCount = 120;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 3.5 + Math.random() * 1.5;
      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: theme === 'light' ? 0x2563eb : 0xffe0cc,
      size: 0.032,
      transparent: true,
      opacity: theme === 'light' ? 0.5 : 0.55,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    materialsRef.current = { pMat, wireMat, octMat };

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xff6b00, 0.35);
    scene.add(ambientLight);
    const pointLight  = new THREE.PointLight(0xff6b00, 2, 10);
    pointLight.position.set(3, 3, 3);
    scene.add(pointLight);
    const pointLight2 = new THREE.PointLight(0xff8c38, 1.5, 10);
    pointLight2.position.set(-3, -2, 2);
    scene.add(pointLight2);

    // Mouse tracking
    const mouse = { x: 0, y: 0 };
    const targetRot = { x: 0, y: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation
    let frameId: number;
    const clock = new THREE.Clock();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth lerp toward mouse
      targetRot.x += (mouse.y * 0.4 - targetRot.x) * 0.05;
      targetRot.y += (mouse.x * 0.4 - targetRot.y) * 0.05;

      icos.rotation.y     = t * 0.08 + targetRot.y;
      icos.rotation.x     = Math.sin(t * 0.1) * 0.3 + targetRot.x;
      icosWire.rotation.y = icos.rotation.y;
      icosWire.rotation.x = icos.rotation.x;

      oct.rotation.y = -t * 0.18;
      oct.rotation.x = t * 0.12;

      ring.rotation.z  = t * 0.07;
      ring2.rotation.z = -t * 0.05;
      ring2.rotation.y = t * 0.04;

      particles.rotation.y = t * 0.02;

      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      materialsRef.current = null;
      mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const mats = materialsRef.current;
    if (!mats) return;
    if (theme === 'light') {
      mats.pMat.color.setHex(0x2563eb);
      mats.pMat.opacity = 0.45;
      mats.wireMat.opacity = 0.45;
      mats.octMat.opacity = 0.65;
    } else {
      mats.pMat.color.setHex(0xffe0cc);
      mats.pMat.opacity = 0.55;
      mats.wireMat.opacity = 0.35;
      mats.octMat.opacity = 0.55;
    }
  }, [theme]);

  return <div ref={mountRef} className={className} style={{ width: '100%', height: '100%' }} />;
}
