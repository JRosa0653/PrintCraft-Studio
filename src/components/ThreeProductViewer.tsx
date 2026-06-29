/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Product, DesignText, DesignImage } from '../types';
import { Sparkles, Settings2, Box, Layers } from 'lucide-react';

interface ThreeProductViewerProps {
  product: Product;
  color: string;
  activeView: 'front' | 'back' | 'sleeve';
  textLayers: DesignText[];
  imageLayers: DesignImage[];
  colorHexMap: Record<string, string>;
  cameraView: 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'angle';
  onResetCameraComplete?: () => void;
  autoRotate: boolean;
  showGrid: boolean;
  showPrintArea: boolean;
}

export default function ThreeProductViewer({
  product,
  color,
  activeView,
  textLayers,
  imageLayers,
  colorHexMap,
  cameraView,
  onResetCameraComplete,
  autoRotate,
  showGrid,
  showPrintArea
}: ThreeProductViewerProps) {
  const [materialFinish, setMaterialFinish] = React.useState<'matte' | 'satin' | 'metallic' | 'canvas'>('matte');
  const [lightingPreset, setLightingPreset] = React.useState<'daylight' | 'cyber' | 'golden' | 'mono'>('daylight');
  const [showDustParticles, setShowDustParticles] = React.useState(true);
  const [pedestalStyle, setPedestalStyle] = React.useState<'none' | 'metallic' | 'concrete'>('none');
  const [explodedView, setExplodedView] = React.useState(false);
  const [wireframeMode, setWireframeMode] = React.useState(false);
  const [isSceneReady, setIsSceneReady] = React.useState(false);
  const [showControls, setShowControls] = React.useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const productGroupRef = useRef<THREE.Group | null>(null);
  const fabricNoiseTextureRef = useRef<THREE.CanvasTexture | null>(null);

  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const fillLightRef = useRef<THREE.DirectionalLight | null>(null);
  const pedestalGroupRef = useRef<THREE.Group | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  // Hidden offscreen canvases for front, back, and sleeve textures
  const canvasFrontRef = useRef<HTMLCanvasElement | null>(null);
  const canvasBackRef = useRef<HTMLCanvasElement | null>(null);
  const canvasSleeveRef = useRef<HTMLCanvasElement | null>(null);

  const textureFrontRef = useRef<THREE.CanvasTexture | null>(null);
  const textureBackRef = useRef<THREE.CanvasTexture | null>(null);
  const textureSleeveRef = useRef<THREE.CanvasTexture | null>(null);

  // Orbit & drag state variables
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const rotationRef = useRef({ x: 0.1, y: -0.4 });
  const zoomRef = useRef(4.2);
  const panRef = useRef({ x: 0, y: 0 });
  const isPanningRef = useRef(false);

  // Target camera position for smooth animated transitions
  const targetCameraPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 4.2));
  const currentCameraPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 4.2));

  // Initialize procedural fabric bump texture (cotton weave)
  const getFabricNoiseTexture = () => {
    if (fabricNoiseTextureRef.current) return fabricNoiseTextureRef.current;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#888888';
      ctx.fillRect(0, 0, 128, 128);
      // Create cotton micro-weave pattern
      for (let x = 0; x < 128; x += 2) {
        for (let y = 0; y < 128; y += 2) {
          const val = Math.floor(Math.random() * 45) + 105;
          ctx.fillStyle = `rgb(${val},${val},${val})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(16, 16);
    fabricNoiseTextureRef.current = texture;
    return texture;
  };

  // Redraw 2D texture canvases with background color, guidelines, and design layers
  const updateCanvases = () => {
    const views = ['front', 'back', 'sleeve'] as const;
    const baseColor = colorHexMap[color] || '#FFFFFF';

    views.forEach(view => {
      let canvas: HTMLCanvasElement | null = null;
      let texture: THREE.CanvasTexture | null = null;

      if (view === 'front') {
        canvas = canvasFrontRef.current;
        texture = textureFrontRef.current;
      } else if (view === 'back') {
        canvas = canvasBackRef.current;
        texture = textureBackRef.current;
      } else {
        canvas = canvasSleeveRef.current;
        texture = textureSleeveRef.current;
      }

      if (!canvas || !texture) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Clear & Paint Background
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add a subtle fabric shading gradient
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 50,
        canvas.width / 2, canvas.height / 2, canvas.width / 1.5
      );
      grad.addColorStop(0, 'rgba(255,255,255,0.08)');
      grad.addColorStop(1, 'rgba(0,0,0,0.12)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Safe Area guidelines (only drawn if active view matches and enabled)
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const zoneW = 340;
      const zoneH = 420;
      const zoneX = centerX - zoneW / 2;
      const zoneY = centerY - zoneH / 2;

      if (showPrintArea && view === activeView) {
        // Safe area (green dashed)
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(zoneX, zoneY, zoneW, zoneH);

        // Bleed area (red dashed, outside)
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.35)';
        ctx.strokeRect(zoneX - 15, zoneY - 15, zoneW + 30, zoneH + 30);
        ctx.setLineDash([]);

        // Small text badge
        ctx.fillStyle = 'rgba(16, 185, 129, 0.7)';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('SAFE AREA', zoneX + 10, zoneY + 20);
      }

      // Draw standard grid helpers
      if (showGrid && view === activeView) {
        ctx.strokeStyle = 'rgba(156, 163, 175, 0.12)';
        ctx.lineWidth = 1;
        // Grid lines
        for (let i = 50; i < canvas.width; i += 50) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, canvas.height);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(canvas.width, i);
          ctx.stroke();
        }

        // Center lines
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(centerX, 0);
        ctx.lineTo(centerX, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, centerY);
        ctx.lineTo(canvas.width, centerY);
        ctx.stroke();
      }

      // Scale calculations (Hidden canvas is 512x512. Normal work area in 2D is 180x220)
      // Scale multiplier: 512 / 180 ~ 2.84, or centered
      const scaleX = (val: number) => centerX + (val - 90) * 1.8;
      const scaleY = (val: number) => centerY + (val - 110) * 1.8;

      // 3. Render Image Layers
      imageLayers
        .filter(img => img.printArea === view)
        .forEach(img => {
          const loadedImg = new Image();
          loadedImg.src = img.src;
          loadedImg.referrerPolicy = 'no-referrer';
          
          // Image drawing with transformation
          ctx.save();
          const targetX = scaleX(img.x);
          const targetY = scaleY(img.y);
          ctx.translate(targetX, targetY);
          ctx.rotate((img.rotation * Math.PI) / 180);
          
          // Smooth scaling
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          
          // Draw image centered
          const baseSize = 180; // normalized standard img size
          const w = baseSize * img.scale * 1.8;
          const h = baseSize * img.scale * 1.8;
          
          // Apply opacity
          ctx.globalAlpha = img.opacity;

          try {
            ctx.drawImage(loadedImg, -w / 2, -h / 2, w, h);
          } catch (e) {
            // Draw a high-contrast elegant fallback if image fails loading
            ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
            ctx.fillRect(-w/2, -h/2, w, h);
            ctx.strokeStyle = '#2563EB';
            ctx.lineWidth = 2;
            ctx.strokeRect(-w/2, -h/2, w, h);
            ctx.fillStyle = '#1D4ED8';
            ctx.font = '10px sans-serif';
            ctx.fillText(img.name || 'Image Layer', -w/2 + 5, 0);
          }
          ctx.restore();
        });

      // 4. Render Text Layers
      textLayers
        .filter(txt => txt.printArea === view)
        .forEach(txt => {
          ctx.save();
          const targetX = scaleX(txt.x);
          const targetY = scaleY(txt.y);
          ctx.translate(targetX, targetY);
          ctx.rotate((txt.rotation * Math.PI) / 180);

          // Configure font styling
          const fontStyle = `${txt.italic ? 'italic ' : ''}${txt.bold ? 'bold ' : ''}`;
          // Multiply standard text size by 1.8 for texture scale
          const pxSize = Math.round(txt.fontSize * 1.8);
          ctx.font = `${fontStyle}${pxSize}px "${txt.font}", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // Outline styling
          ctx.lineJoin = 'round';
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 4;

          // Advanced shadows / Glow
          ctx.shadowColor = 'rgba(0,0,0,0.5)';
          ctx.shadowBlur = 4;
          ctx.shadowOffsetX = 2;
          ctx.shadowOffsetY = 2;

          // Draw outline text if requested
          if (txt.underline) {
            ctx.fillStyle = txt.color;
            ctx.fillText(txt.text, 0, 0);
            // Draw custom underline
            ctx.strokeStyle = txt.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            const textMetrics = ctx.measureText(txt.text);
            const textW = textMetrics.width;
            ctx.moveTo(-textW / 2, pxSize / 2 + 2);
            ctx.lineTo(textW / 2, pxSize / 2 + 2);
            ctx.stroke();
          } else {
            ctx.fillStyle = txt.color;
            ctx.fillText(txt.text, 0, 0);
          }

          ctx.restore();
        });

      // Request WebGL texture update
      texture.needsUpdate = true;
    });
  };

  // Re-run canvas update on property changes
  useEffect(() => {
    // We delay slightly to let image assets fetch or render
    const timer = setTimeout(() => {
      updateCanvases();
    }, 100);
    return () => clearTimeout(timer);
  }, [textLayers, imageLayers, color, activeView, showGrid, showPrintArea]);

  // Construct the custom 3D parametric garment geometry
  const buildProductModels = (garmentId: string) => {
    const group = new THREE.Group();

    // Dynamically calculate PBR factors
    let r = 0.85; // roughness
    let m = 0.15; // metalness
    let bs = 0.005; // bump scale
    let cc = 0.05; // clearcoat

    if (materialFinish === 'satin') {
      r = 0.4;
      m = 0.2;
      bs = 0.002;
      cc = 0.3;
    } else if (materialFinish === 'metallic') {
      r = 0.15;
      m = 0.95;
      bs = 0.001;
      cc = 0.8;
    } else if (materialFinish === 'canvas') {
      r = 0.95;
      m = 0.05;
      bs = 0.015;
      cc = 0.0;
    }

    const basePBR = {
      roughness: r,
      metalness: m,
      bumpMap: getFabricNoiseTexture(),
      bumpScale: bs,
      clearcoat: cc,
      clearcoatRoughness: 0.8
    };

    const garmentColorHex = colorHexMap[color] || '#FFFFFF';
    const bodyColor = new THREE.Color(garmentColorHex);

    const normalMaterial = new THREE.MeshPhysicalMaterial({
      color: bodyColor,
      wireframe: wireframeMode,
      ...basePBR
    });

    const frontMaterial = new THREE.MeshPhysicalMaterial({
      color: bodyColor,
      map: textureFrontRef.current,
      wireframe: wireframeMode,
      ...basePBR
    });

    const backMaterial = new THREE.MeshPhysicalMaterial({
      color: bodyColor,
      map: textureBackRef.current,
      wireframe: wireframeMode,
      ...basePBR
    });

    const sleeveMaterial = new THREE.MeshPhysicalMaterial({
      color: bodyColor,
      map: textureSleeveRef.current,
      wireframe: wireframeMode,
      ...basePBR
    });

    const category = product.category?.toLowerCase() || '';
    const name = product.name?.toLowerCase() || '';

    // Render corresponding 3D shapes
    if (category.includes('hoodie') || name.includes('hoodie')) {
      // 1. HOODIE MODEL
      // Main Body
      const bodyGeo = new THREE.BoxGeometry(1.6, 2.1, 0.7, 4, 4, 4);
      // Front face material is mapping Front print, Back is mapping Back print
      const materials = [
        normalMaterial, // Right
        normalMaterial, // Left
        normalMaterial, // Top
        normalMaterial, // Bottom
        frontMaterial,  // Front (Face 4)
        backMaterial   // Back (Face 5)
      ];
      const bodyMesh = new THREE.Mesh(bodyGeo, materials);
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      group.add(bodyMesh);

      // Kangaroo pocket
      const pocketGeo = new THREE.BoxGeometry(0.9, 0.45, 0.08);
      const pocket = new THREE.Mesh(pocketGeo, normalMaterial);
      pocket.position.set(0, -0.6, 0.36);
      pocket.rotation.x = -0.05;
      pocket.castShadow = true;
      group.add(pocket);

      // Zipper line if Zip Hoodie
      if (name.includes('zip')) {
        const zipGeo = new THREE.BoxGeometry(0.04, 1.4, 0.02);
        const zip = new THREE.Mesh(zipGeo, new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.9, roughness: 0.2 }));
        zip.position.set(0, 0.2, 0.365);
        group.add(zip);
      }

      // Sleeves Left & Right
      const leftSleeveGeo = new THREE.CylinderGeometry(0.24, 0.16, 1.6, 16);
      const leftSleeve = new THREE.Mesh(leftSleeveGeo, sleeveMaterial);
      leftSleeve.position.set(-1.1, 0.3, 0);
      leftSleeve.rotation.z = 0.9;
      leftSleeve.castShadow = true;
      group.add(leftSleeve);

      const rightSleeveGeo = new THREE.CylinderGeometry(0.24, 0.16, 1.6, 16);
      const rightSleeve = new THREE.Mesh(rightSleeveGeo, sleeveMaterial);
      rightSleeve.position.set(1.1, 0.3, 0);
      rightSleeve.rotation.z = -0.9;
      rightSleeve.castShadow = true;
      group.add(rightSleeve);

      // Hoodie dome behind neck
      const hoodGeo = new THREE.SphereGeometry(0.48, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.7);
      const hood = new THREE.Mesh(hoodGeo, normalMaterial);
      hood.position.set(0, 1.15, -0.2);
      hood.rotation.x = 0.45;
      hood.castShadow = true;
      group.add(hood);

      // Drawstrings
      const stringGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.6);
      const strMaterial = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.9 });
      const strL = new THREE.Mesh(stringGeo, strMaterial);
      strL.position.set(-0.15, 0.7, 0.36);
      strL.rotation.z = 0.05;
      group.add(strL);

      const strR = new THREE.Mesh(stringGeo, strMaterial);
      strR.position.set(0.15, 0.7, 0.36);
      strR.rotation.z = -0.05;
      group.add(strR);

    } else if (category.includes('polo') || name.includes('polo')) {
      // 2. POLO SHIRT
      const bodyGeo = new THREE.BoxGeometry(1.5, 2.0, 0.55, 4, 4, 4);
      const materials = [
        normalMaterial, normalMaterial, normalMaterial, normalMaterial,
        frontMaterial, backMaterial
      ];
      const bodyMesh = new THREE.Mesh(bodyGeo, materials);
      bodyMesh.castShadow = true;
      group.add(bodyMesh);

      // Left short sleeve
      const leftSleeveGeo = new THREE.CylinderGeometry(0.22, 0.20, 0.6, 16);
      const leftSleeve = new THREE.Mesh(leftSleeveGeo, sleeveMaterial);
      leftSleeve.position.set(-0.95, 0.65, 0);
      leftSleeve.rotation.z = 0.7;
      leftSleeve.castShadow = true;
      group.add(leftSleeve);

      // Right short sleeve
      const rightSleeveGeo = new THREE.CylinderGeometry(0.22, 0.20, 0.6, 16);
      const rightSleeve = new THREE.Mesh(rightSleeveGeo, sleeveMaterial);
      rightSleeve.position.set(0.95, 0.65, 0);
      rightSleeve.rotation.z = -0.7;
      rightSleeve.castShadow = true;
      group.add(rightSleeve);

      // Folded Collar
      const collarLGeo = new THREE.BoxGeometry(0.4, 0.08, 0.3);
      const collarL = new THREE.Mesh(collarLGeo, normalMaterial);
      collarL.position.set(-0.22, 1.05, 0.15);
      collarL.rotation.set(0.1, 0, -0.3);
      group.add(collarL);

      const collarRGeo = new THREE.BoxGeometry(0.4, 0.08, 0.3);
      const collarR = new THREE.Mesh(collarRGeo, normalMaterial);
      collarR.position.set(0.22, 1.05, 0.15);
      collarR.rotation.set(0.1, 0, 0.3);
      group.add(collarR);

      // Placket with buttons
      const placketGeo = new THREE.BoxGeometry(0.1, 0.4, 0.03);
      const placket = new THREE.Mesh(placketGeo, normalMaterial);
      placket.position.set(0, 0.8, 0.28);
      group.add(placket);

    } else if (category.includes('sweatshirt') || name.includes('sweat') || category.includes('sweater')) {
      // 3. SWEATSHIRT
      const bodyGeo = new THREE.BoxGeometry(1.5, 2.0, 0.65, 4, 4, 4);
      const materials = [
        normalMaterial, normalMaterial, normalMaterial, normalMaterial,
        frontMaterial, backMaterial
      ];
      const bodyMesh = new THREE.Mesh(bodyGeo, materials);
      bodyMesh.castShadow = true;
      group.add(bodyMesh);

      // Long sleeves
      const leftSleeveGeo = new THREE.CylinderGeometry(0.23, 0.15, 1.5, 16);
      const leftSleeve = new THREE.Mesh(leftSleeveGeo, sleeveMaterial);
      leftSleeve.position.set(-1.05, 0.4, 0);
      leftSleeve.rotation.z = 0.8;
      leftSleeve.castShadow = true;
      group.add(leftSleeve);

      const rightSleeveGeo = new THREE.CylinderGeometry(0.23, 0.15, 1.5, 16);
      const rightSleeve = new THREE.Mesh(rightSleeveGeo, sleeveMaterial);
      rightSleeve.position.set(1.05, 0.4, 0);
      rightSleeve.rotation.z = -0.8;
      rightSleeve.castShadow = true;
      group.add(rightSleeve);

      // Ribbed waistband & collar
      const bandGeo = new THREE.TorusGeometry(0.48, 0.06, 8, 32);
      const band = new THREE.Mesh(bandGeo, normalMaterial);
      band.position.set(0, 1.02, 0);
      band.rotation.x = Math.PI/2;
      group.add(band);

    } else if (category.includes('long sleeve') || name.includes('long sleeve')) {
      // 4. LONG SLEEVE SHIRT
      const bodyGeo = new THREE.BoxGeometry(1.4, 1.9, 0.5, 4, 4, 4);
      const materials = [
        normalMaterial, normalMaterial, normalMaterial, normalMaterial,
        frontMaterial, backMaterial
      ];
      const bodyMesh = new THREE.Mesh(bodyGeo, materials);
      bodyMesh.castShadow = true;
      group.add(bodyMesh);

      // Long thin sleeves
      const leftSleeveGeo = new THREE.CylinderGeometry(0.21, 0.14, 1.5, 16);
      const leftSleeve = new THREE.Mesh(leftSleeveGeo, sleeveMaterial);
      leftSleeve.position.set(-1.0, 0.4, 0);
      leftSleeve.rotation.z = 0.8;
      leftSleeve.castShadow = true;
      group.add(leftSleeve);

      const rightSleeveGeo = new THREE.CylinderGeometry(0.21, 0.14, 1.5, 16);
      const rightSleeve = new THREE.Mesh(rightSleeveGeo, sleeveMaterial);
      rightSleeve.position.set(1.0, 0.4, 0);
      rightSleeve.rotation.z = -0.8;
      rightSleeve.castShadow = true;
      group.add(rightSleeve);

    } else if (category.includes('cap') || name.includes('cap') || category.includes('hat')) {
      // 5. HAT / CAP
      // Cap Dome
      const domeGeo = new THREE.SphereGeometry(0.65, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const domeMaterials = [
        frontMaterial, // Front mapped texture
        normalMaterial
      ];
      // Create mesh
      const dome = new THREE.Mesh(domeGeo, frontMaterial);
      dome.position.set(0, 0, 0);
      dome.castShadow = true;
      group.add(dome);

      // Visor / Bill / Brim
      const billGeo = new THREE.BoxGeometry(0.9, 0.03, 0.65);
      const bill = new THREE.Mesh(billGeo, normalMaterial);
      bill.position.set(0, -0.05, 0.65);
      bill.rotation.x = 0.15;
      bill.castShadow = true;
      group.add(bill);

      // Cap button on top
      const btnGeo = new THREE.SphereGeometry(0.06, 8, 8);
      const btn = new THREE.Mesh(btnGeo, normalMaterial);
      btn.position.set(0, 0.64, 0);
      group.add(btn);

    } else if (category.includes('tote') || name.includes('tote') || category.includes('bag')) {
      // 6. TOTE BAG
      const bagGeo = new THREE.BoxGeometry(1.4, 1.5, 0.15, 2, 2, 2);
      const materials = [
        normalMaterial, normalMaterial, normalMaterial, normalMaterial,
        frontMaterial, backMaterial
      ];
      const bagMesh = new THREE.Mesh(bagGeo, materials);
      bagMesh.castShadow = true;
      group.add(bagMesh);

      // Handles
      const hLGeo = new THREE.TorusGeometry(0.25, 0.03, 8, 32, Math.PI);
      const handleL = new THREE.Mesh(hLGeo, normalMaterial);
      handleL.position.set(-0.3, 0.75, 0.02);
      handleL.rotation.x = 0.1;
      group.add(handleL);

      const handleR = new THREE.Mesh(hLGeo, normalMaterial);
      handleR.position.set(0.3, 0.75, 0.02);
      handleR.rotation.x = -0.1;
      group.add(handleR);

    } else if (category.includes('mug') || name.includes('mug') || category.includes('cup')) {
      // 7. MUG
      const mugGeo = new THREE.CylinderGeometry(0.6, 0.6, 1.4, 32, 1, true); // Open cylinder
      const mugMesh = new THREE.Mesh(mugGeo, frontMaterial);
      mugMesh.castShadow = true;
      group.add(mugMesh);

      // Bottom disk
      const btmGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.02, 32);
      const btm = new THREE.Mesh(btmGeo, normalMaterial);
      btm.position.y = -0.7;
      group.add(btm);

      // Inside cylinder
      const insideGeo = new THREE.CylinderGeometry(0.56, 0.56, 1.36, 32);
      const insideMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 });
      const inside = new THREE.Mesh(insideGeo, insideMat);
      inside.position.y = 0.02;
      group.add(inside);

      // Handle (Torus segment)
      const handleGeo = new THREE.TorusGeometry(0.35, 0.09, 12, 32, Math.PI * 1.3);
      const handle = new THREE.Mesh(handleGeo, normalMaterial);
      handle.position.set(-0.62, 0, 0);
      handle.rotation.z = Math.PI * 0.35;
      handle.castShadow = true;
      group.add(handle);

    } else {
      // 8. T-SHIRT (Classic, Oversized, Premium Cotton, Tank Top)
      const isOversized = name.includes('oversized');
      const isTank = name.includes('tank');

      // Main Torso dimensions
      const w = isOversized ? 1.7 : 1.4;
      const h = isOversized ? 2.1 : 1.9;
      const d = isOversized ? 0.65 : 0.48;

      const bodyGeo = new THREE.BoxGeometry(w, h, d, 4, 4, 4);
      const materials = [
        normalMaterial, normalMaterial, normalMaterial, normalMaterial,
        frontMaterial, backMaterial
      ];
      const bodyMesh = new THREE.Mesh(bodyGeo, materials);
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      group.add(bodyMesh);

      // Sleeves
      if (!isTank) {
        const sw = isOversized ? 0.28 : 0.22;
        const sh = isOversized ? 0.75 : 0.55;

        // Left short sleeve
        const leftSleeveGeo = new THREE.CylinderGeometry(sw, sw * 0.9, sh, 16);
        const leftSleeve = new THREE.Mesh(leftSleeveGeo, sleeveMaterial);
        leftSleeve.position.set(-w * 0.65, h * 0.32, 0);
        leftSleeve.rotation.z = isOversized ? 0.8 : 0.7;
        leftSleeve.castShadow = true;
        group.add(leftSleeve);

        // Right short sleeve
        const rightSleeveGeo = new THREE.CylinderGeometry(sw, sw * 0.9, sh, 16);
        const rightSleeve = new THREE.Mesh(rightSleeveGeo, sleeveMaterial);
        rightSleeve.position.set(w * 0.65, h * 0.32, 0);
        rightSleeve.rotation.z = isOversized ? -0.8 : -0.7;
        rightSleeve.castShadow = true;
        group.add(rightSleeve);
      } else {
        // Tank top cuts on shoulder
        const strapGeo = new THREE.BoxGeometry(0.12, 0.4, 0.12);
        const strapL = new THREE.Mesh(strapGeo, normalMaterial);
        strapL.position.set(-w * 0.35, h * 0.52, 0);
        group.add(strapL);

        const strapR = new THREE.Mesh(strapGeo, normalMaterial);
        strapR.position.set(w * 0.35, h * 0.52, 0);
        group.add(strapR);
      }

      // Collar detail (Crew neck rim)
      const ringGeo = new THREE.TorusGeometry(0.24, 0.032, 8, 32);
      const ring = new THREE.Mesh(ringGeo, normalMaterial);
      ring.position.set(0, h * 0.5, 0);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
    }

    return group;
  };

  // Rebuild the 3D model whenever the product, color, or materialFinish change
  useEffect(() => {
    if (!sceneRef.current) return;

    // Remove existing product meshes from scene
    if (productGroupRef.current) {
      sceneRef.current.remove(productGroupRef.current);
    }

    // Build fresh model group
    const newGroup = buildProductModels(product.id);
    
    // Save default positions of meshes for animated exploded views
    newGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.userData.defaultPosition = child.position.clone();
      }
    });

    productGroupRef.current = newGroup;
    sceneRef.current.add(newGroup);

    // Initial scale or position adjustments based on product
    if (product.category?.toLowerCase().includes('cap')) {
      newGroup.position.set(0, -0.15, 0);
    } else if (product.category?.toLowerCase().includes('mug')) {
      newGroup.position.set(0, -0.1, 0);
    } else {
      newGroup.position.set(0, -0.1, 0);
    }
  }, [product, color, materialFinish]);

  // Main Three.js Init & Render Loop
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 380;

    // 1. Create Scene
    const scene = new THREE.Scene();
    scene.background = null; // Transparent background to blend into React container
    sceneRef.current = scene;

    // 2. Create Camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 20);
    camera.position.set(0, 0.2, 4.2);
    cameraRef.current = camera;

    // 3. Create Renderer with shadows and anti-aliasing
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Create Studio Lighting setup (PBR / HDR Simulation)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambientLight);
    ambientLightRef.current = ambientLight;

    // Directional Front/Key Light
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(1.5, 2.5, 3.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 10;
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2;
    keyLight.shadow.camera.bottom = -2;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    // Directional Back / Rim Light
    const rimLight = new THREE.DirectionalLight(0xfff0e0, 0.95);
    rimLight.position.set(-2, 1.5, -3);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    // Fill Soft Light
    const fillLight = new THREE.DirectionalLight(0xe0f0ff, 0.65);
    fillLight.position.set(-2.5, -1, 2);
    scene.add(fillLight);
    fillLightRef.current = fillLight;

    // Subtly lit shadow catcher floor
    const floorGeo = new THREE.PlaneGeometry(10, 10);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.12 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.35;
    floor.receiveShadow = true;
    scene.add(floor);

    // Initialize Canvas Textures
    const createTextureCanvas = (ref: React.MutableRefObject<HTMLCanvasElement | null>, texRef: React.MutableRefObject<THREE.CanvasTexture | null>) => {
      const cvs = document.createElement('canvas');
      cvs.width = 512;
      cvs.height = 512;
      ref.current = cvs;
      const tex = new THREE.CanvasTexture(cvs);
      tex.colorSpace = THREE.SRGBColorSpace;
      texRef.current = tex;
    };

    createTextureCanvas(canvasFrontRef, textureFrontRef);
    createTextureCanvas(canvasBackRef, textureBackRef);
    createTextureCanvas(canvasSleeveRef, textureSleeveRef);

    // Build the Initial Garment 3D Model
    const pGroup = buildProductModels(product.id);
    
    // Save default positions of meshes for animated exploded views
    pGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.userData.defaultPosition = child.position.clone();
      }
    });

    productGroupRef.current = pGroup;
    scene.add(pGroup);

    // Initial canvas draws
    updateCanvases();

    setIsSceneReady(true);

    // 5. Animating Render Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (productGroupRef.current) {
        // Auto-rotation (optional toggle)
        if (autoRotate && !isDraggingRef.current) {
          rotationRef.current.y += 0.006;
        }

        // Apply smooth inertia damping to mouse rotation
        productGroupRef.current.rotation.y += (rotationRef.current.y - productGroupRef.current.rotation.y) * 0.12;
        productGroupRef.current.rotation.x += (rotationRef.current.x - productGroupRef.current.rotation.x) * 0.12;

        // Smooth exploded view transition
        productGroupRef.current.children.forEach(child => {
          if (child instanceof THREE.Mesh) {
            const defaultPos = child.userData.defaultPosition || child.position.clone();
            if (!child.userData.defaultPosition) {
              child.userData.defaultPosition = defaultPos.clone();
            }

            const targetPos = defaultPos.clone();
            if (explodedViewRef.current) {
              // Push outwards based on default coordinates
              if (defaultPos.x < -0.1) {
                targetPos.x -= 0.45; // left sleeve outward
              } else if (defaultPos.x > 0.1) {
                targetPos.x += 0.45; // right sleeve outward
              }
              if (defaultPos.z > 0.1) {
                targetPos.z += 0.35; // pocket or front panel forward
              } else if (defaultPos.z < -0.1) {
                targetPos.z -= 0.35; // hood or back panel backward
              }
              if (defaultPos.y > 0.8) {
                targetPos.y += 0.35; // collar or top elements upward
              }
            }
            child.position.lerp(targetPos, 0.12);
          }
        });
      }

      if (particlesRef.current) {
        const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 1; i < positions.length; i += 3) {
          positions[i] -= 0.004; // fall slowly
          if (positions[i] < -2.2) {
            positions[i] = 2.2; // wrap around
          }
        }
        particlesRef.current.geometry.attributes.position.needsUpdate = true;
        particlesRef.current.rotation.y += 0.001;
      }

      // Smooth camera position transitions (LERP)
      if (cameraRef.current) {
        cameraRef.current.position.lerp(targetCameraPosRef.current, 0.08);
        cameraRef.current.lookAt(0, 0, 0);
      }

      renderer.render(scene, camera);
    };

    animate();

    // 6. Handle Container resizing elegantly
    const handleResize = () => {
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 380;
      if (cameraRef.current && rendererRef.current) {
        cameraRef.current.aspect = w / h;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(w, h);
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      setIsSceneReady(false);
      if (rendererRef.current && container.contains(rendererRef.current.domElement)) {
        container.removeChild(rendererRef.current.domElement);
      }
      // Dispose textures
      if (textureFrontRef.current) textureFrontRef.current.dispose();
      if (textureBackRef.current) textureBackRef.current.dispose();
      if (textureSleeveRef.current) textureSleeveRef.current.dispose();
      if (fabricNoiseTextureRef.current) fabricNoiseTextureRef.current.dispose();
    };
  }, []);

  const explodedViewRef = useRef(false);
  const wireframeModeRef = useRef(false);

  useEffect(() => {
    explodedViewRef.current = explodedView;
  }, [explodedView]);

  useEffect(() => {
    wireframeModeRef.current = wireframeMode;
  }, [wireframeMode]);

  // Handle dynamic pedestal changes
  const buildPedestal = (style: string) => {
    const pedestalGroup = new THREE.Group();
    if (style === 'none') return pedestalGroup;

    const geo = new THREE.CylinderGeometry(0.9, 1.0, 0.25, 32);
    let mat: THREE.Material;

    if (style === 'metallic') {
      mat = new THREE.MeshPhysicalMaterial({
        color: 0xd4af37, // gold bronze
        metalness: 0.9,
        roughness: 0.15,
        clearcoat: 1.0
      });
    } else { // concrete
      mat = new THREE.MeshPhysicalMaterial({
        color: 0x444444,
        metalness: 0.1,
        roughness: 0.9
      });
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = -1.25;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pedestalGroup.add(mesh);

    // Neon glowing ring
    const rimGeo = new THREE.TorusGeometry(0.88, 0.015, 8, 32);
    const rimColor = style === 'metallic' ? 0xffaa00 : 0x00ffcc;
    const rimMat = new THREE.MeshBasicMaterial({ color: rimColor });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -1.12;
    pedestalGroup.add(rim);

    return pedestalGroup;
  };

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !isSceneReady) return;

    if (pedestalGroupRef.current) {
      scene.remove(pedestalGroupRef.current);
    }

    const newPedestal = buildPedestal(pedestalStyle);
    pedestalGroupRef.current = newPedestal;
    scene.add(newPedestal);
  }, [pedestalStyle, isSceneReady]);

  // Handle dynamic dust particles
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !isSceneReady) return;

    if (particlesRef.current) {
      scene.remove(particlesRef.current);
      particlesRef.current = null;
    }

    if (showDustParticles) {
      const particleCount = 80;
      const particleGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 6;      // x
        positions[i + 1] = (Math.random() - 0.5) * 5;  // y
        positions[i + 2] = (Math.random() - 0.5) * 6;  // z
      }
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: lightingPreset === 'cyber' ? 0x00ffff : 0xffffff,
        size: 0.045,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);
      particlesRef.current = particles;
    }
  }, [showDustParticles, isSceneReady, lightingPreset]);

  // Handle dynamic lighting updates
  useEffect(() => {
    const ambient = ambientLightRef.current;
    const key = keyLightRef.current;
    const rim = rimLightRef.current;
    const fill = fillLightRef.current;

    if (!ambient || !key || !rim || !fill) return;

    if (lightingPreset === 'daylight') {
      ambient.color.setHex(0xffffff); ambient.intensity = 0.6;
      key.color.setHex(0xfff8f0); key.intensity = 1.3; key.position.set(1.5, 2.5, 3.5);
      rim.color.setHex(0xffe0d0); rim.intensity = 1.0; rim.position.set(-2, 2, -3);
      fill.color.setHex(0xe0f0ff); fill.intensity = 0.7; fill.position.set(-2.5, -1, 2);
    } else if (lightingPreset === 'cyber') {
      ambient.color.setHex(0x221144); ambient.intensity = 0.4;
      key.color.setHex(0xff00ff); key.intensity = 1.6; key.position.set(1.5, 2.0, 3.0);
      rim.color.setHex(0x00ffff); rim.intensity = 1.8; rim.position.set(-2, 1.5, -3);
      fill.color.setHex(0x330088); fill.intensity = 0.9; fill.position.set(-2.5, -2, 2);
    } else if (lightingPreset === 'golden') {
      ambient.color.setHex(0x442211); ambient.intensity = 0.3;
      key.color.setHex(0xffaa44); key.intensity = 1.8; key.position.set(3.0, 1.5, 2.0);
      rim.color.setHex(0xffdd88); rim.intensity = 1.2; rim.position.set(-3, 2, -2);
      fill.color.setHex(0x221100); fill.intensity = 0.5; fill.position.set(-1.0, -1.0, 3.0);
    } else if (lightingPreset === 'mono') {
      ambient.color.setHex(0x111111); ambient.intensity = 0.2;
      key.color.setHex(0xffffff); key.intensity = 2.0; key.position.set(1.5, 4.0, 2.0);
      rim.color.setHex(0x777777); rim.intensity = 1.5; rim.position.set(-3.0, 2.0, -3.0);
      fill.color.setHex(0x222222); fill.intensity = 0.3; fill.position.set(-2.0, -1.0, 2.0);
    }
  }, [lightingPreset]);

  // Handle wireframe transitions dynamically
  useEffect(() => {
    if (!productGroupRef.current) return;

    productGroupRef.current.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (Array.isArray(child.material)) {
          child.material.forEach(mat => {
            if (mat instanceof THREE.MeshStandardMaterial) {
              mat.wireframe = wireframeMode;
            }
          });
        } else if (child.material instanceof THREE.MeshStandardMaterial) {
          child.material.wireframe = wireframeMode;
        }
      }
    });
  }, [wireframeMode, product, color, materialFinish]);

  // Update target camera perspective based on user-selected views with smooth glide
  useEffect(() => {
    if (!cameraRef.current) return;

    // Map view designations to precise 3D spherical positions
    const dist = zoomRef.current;
    switch (cameraView) {
      case 'front':
        targetCameraPosRef.current.set(0, 0, dist);
        rotationRef.current = { x: 0.1, y: 0 };
        break;
      case 'back':
        targetCameraPosRef.current.set(0, 0, dist);
        rotationRef.current = { x: 0.1, y: Math.PI };
        break;
      case 'left':
        targetCameraPosRef.current.set(0, 0, dist);
        rotationRef.current = { x: 0.1, y: -Math.PI / 2 };
        break;
      case 'right':
        targetCameraPosRef.current.set(0, 0, dist);
        rotationRef.current = { x: 0.1, y: Math.PI / 2 };
        break;
      case 'top':
        targetCameraPosRef.current.set(0, dist * 0.9, 0.1);
        rotationRef.current = { x: Math.PI / 2.2, y: rotationRef.current.y };
        break;
      case 'bottom':
        targetCameraPosRef.current.set(0, -dist * 0.9, 0.1);
        rotationRef.current = { x: -Math.PI / 2.2, y: rotationRef.current.y };
        break;
      case 'angle':
      default:
        targetCameraPosRef.current.set(0, 0.3, dist);
        rotationRef.current = { x: 0.15, y: -0.45 };
        break;
    }

    if (onResetCameraComplete) {
      onResetCameraComplete();
    }
  }, [cameraView]);

  // Touch & Mouse event handlers for 360° rotation and camera control
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;

    const deltaMove = {
      x: e.clientX - previousMousePositionRef.current.x,
      y: e.clientY - previousMousePositionRef.current.y
    };

    // Calculate rotation increments
    rotationRef.current.y += deltaMove.x * 0.007;
    // Lock vertical rotation bounds
    rotationRef.current.x = Math.max(-0.6, Math.min(0.8, rotationRef.current.x + deltaMove.y * 0.007));

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  // Pinch-to-zoom mouse wheel support
  const handleWheel = (e: React.WheelEvent) => {
    const zoomDelta = e.deltaY * 0.0025;
    zoomRef.current = Math.max(2.5, Math.min(7.0, zoomRef.current + zoomDelta));
    targetCameraPosRef.current.setLength(zoomRef.current);
  };

  // Mobile Touch Gestures
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDraggingRef.current && e.touches.length === 1) {
      const deltaMove = {
        x: e.touches[0].clientX - previousMousePositionRef.current.x,
        y: e.touches[0].clientY - previousMousePositionRef.current.y
      };

      rotationRef.current.y += deltaMove.x * 0.01;
      rotationRef.current.x = Math.max(-0.6, Math.min(0.8, rotationRef.current.x + deltaMove.y * 0.01));

      previousMousePositionRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center">
      {/* 3D Viewport container */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full h-[400px] sm:h-[480px] bg-transparent cursor-grab active:cursor-grabbing outline-none select-none rounded-3xl animate-fade-in"
        id="three-3d-viewport-canvas-container"
      />

      {/* Advanced Studio Overlay Control Panel */}
      {showControls ? (
        <div className="absolute top-16 right-4 flex flex-col gap-2.5 max-w-[280px] sm:max-w-xs pointer-events-auto bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-gray-150 z-20 transition-all duration-300">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-1">
            <div className="flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5 text-blue-600 animate-spin-slow" />
              <h4 className="text-[10px] font-extrabold text-gray-800 uppercase tracking-wider">3D Studio Pro</h4>
            </div>
            <button
              onClick={() => setShowControls(false)}
              className="text-[9px] font-extrabold text-gray-400 hover:text-gray-600 px-2 py-0.5 rounded-md hover:bg-gray-100 cursor-pointer transition-colors"
              title="Ocultar panel"
            >
              Minimizar
            </button>
          </div>

          {/* Material Finish */}
          <div className="space-y-1">
            <label className="text-[8.5px] font-extrabold text-gray-500 uppercase tracking-wider">Fabric Material</label>
            <div className="grid grid-cols-2 gap-1">
              {(['matte', 'satin', 'metallic', 'canvas'] as const).map(style => (
                <button
                  key={style}
                  onClick={() => setMaterialFinish(style)}
                  className={`text-[9px] py-1 px-1.5 rounded-lg border font-bold capitalize cursor-pointer transition-all ${
                    materialFinish === style
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                      : 'bg-gray-50/50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {style === 'canvas' ? 'Heavy Canvas' : style === 'satin' ? 'Luxury Satin' : style === 'metallic' ? 'Gold Foil' : 'Classic Matte'}
                </button>
              ))}
            </div>
          </div>

          {/* Lighting Setups */}
          <div className="space-y-1">
            <label className="text-[8.5px] font-extrabold text-gray-500 uppercase tracking-wider">Studio Lighting</label>
            <div className="grid grid-cols-2 gap-1">
              {(['daylight', 'cyber', 'golden', 'mono'] as const).map(light => (
                <button
                  key={light}
                  onClick={() => setLightingPreset(light)}
                  className={`text-[9px] py-1 px-1.5 rounded-lg border font-bold capitalize cursor-pointer transition-all ${
                    lightingPreset === light
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                      : 'bg-gray-50/50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {light === 'mono' ? 'Noir Monochrome' : light === 'cyber' ? 'Cyber Neon' : light === 'golden' ? 'Golden Hour' : 'Daylight Studio'}
                </button>
              ))}
            </div>
          </div>

          {/* Stage & Pedestals */}
          <div className="space-y-1">
            <label className="text-[8.5px] font-extrabold text-gray-500 uppercase tracking-wider">Showroom Platform</label>
            <div className="grid grid-cols-3 gap-1">
              {(['none', 'metallic', 'concrete'] as const).map(ped => (
                <button
                  key={ped}
                  onClick={() => setPedestalStyle(ped)}
                  className={`text-[9px] py-1 px-1 rounded-lg border font-bold capitalize cursor-pointer transition-all ${
                    pedestalStyle === ped
                      ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                      : 'bg-gray-50/50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {ped === 'none' ? 'Air' : ped === 'metallic' ? 'Gold' : 'Stone'}
                </button>
              ))}
            </div>
          </div>

          {/* Futuristic FX & Wireframe */}
          <div className="flex items-center justify-between gap-1.5 border-t border-gray-100 pt-2.5">
            <button
              onClick={() => setExplodedView(!explodedView)}
              className={`flex-1 flex items-center justify-center gap-1 text-[9px] py-1 px-1.5 rounded-lg border font-extrabold cursor-pointer transition-all ${
                explodedView
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                  : 'bg-gray-50/50 border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
              title="Separates the 3D model parts dynamically"
            >
              <Layers className="w-3 h-3" />
              <span>Explode</span>
            </button>

            <button
              onClick={() => setWireframeMode(!wireframeMode)}
              className={`flex-1 flex items-center justify-center gap-1 text-[9px] py-1 px-1.5 rounded-lg border font-extrabold cursor-pointer transition-all ${
                wireframeMode
                  ? 'bg-purple-600 border-purple-600 text-white shadow-xs'
                  : 'bg-gray-50/50 border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
              title="Toggle CAD engineering wireframe mode"
            >
              <Box className="w-3 h-3" />
              <span>CAD Wire</span>
            </button>

            <button
              onClick={() => setShowDustParticles(!showDustParticles)}
              className={`flex-1 flex items-center justify-center gap-1 text-[9px] py-1 px-1.5 rounded-lg border font-extrabold cursor-pointer transition-all ${
                showDustParticles
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                  : 'bg-gray-50/50 border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
              title="Toggle floating ambient light particles"
            >
              <Sparkles className="w-3 h-3" />
              <span>FX</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowControls(true)}
          className="absolute top-16 right-4 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-lg border border-gray-150 text-[10px] font-extrabold text-gray-700 hover:text-blue-600 transition-all cursor-pointer z-20 animate-fade-in pointer-events-auto"
        >
          <Settings2 className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          <span>Configurar Estudio 3D</span>
        </button>
      )}

      {/* Visual touch helper lines */}
      <div className="absolute top-4 left-4 pointer-events-none bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-full text-[9px] font-mono font-bold text-white tracking-wider uppercase flex items-center gap-1.5 shadow-md">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>3D Studio PBR Live</span>
      </div>

      <div className="absolute bottom-4 right-4 pointer-events-none text-[8px] font-mono font-bold text-gray-500 bg-white/90 backdrop-blur-md px-2 py-1 rounded shadow-sm border border-gray-100">
        Drag to Rotate • Scroll/Pinch to Zoom
      </div>
    </div>
  );
}
