import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface NeuralShield3DProps {
  variant?: 'hero' | 'compact'
  onDeflect?: (count: number) => void
  className?: string
}

export function NeuralShield3D({ variant = 'hero', onDeflect, className = '' }: NeuralShield3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    let animationId = 0
    let renderer: THREE.WebGLRenderer | null = null

    try {
      const width = container.clientWidth || (variant === 'hero' ? 600 : 260)
      const height = container.clientHeight || (variant === 'hero' ? 460 : 240)
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
      camera.position.set(0, variant === 'hero' ? 0.4 : 0, variant === 'hero' ? 7.2 : 5.2)

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
      renderer.setSize(width, height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (variant === 'hero') {
        const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.7)
        scene.add(ambientLight)
        const cyanLight = new THREE.PointLight(0x00e5ff, 2.2, 20)
        cyanLight.position.set(4, 3, 4)
        scene.add(cyanLight)
        const violetLight = new THREE.PointLight(0x8b5cf6, 2.0, 20)
        violetLight.position.set(-4, -2, 3)
        scene.add(violetLight)

        const rootGroup = new THREE.Group()
        scene.add(rootGroup)

        // Holographic AI Brain Core
        const brainGeo = new THREE.IcosahedronGeometry(1.15, 2)
        const brainMat = new THREE.MeshPhongMaterial({
          color: 0x8b5cf6,
          emissive: 0x23005c,
          wireframe: true,
          transparent: true,
          opacity: 0.75,
        })
        const brainMesh = new THREE.Mesh(brainGeo, brainMat)
        rootGroup.add(brainMesh)

        const innerCoreGeo = new THREE.OctahedronGeometry(0.68, 1)
        const innerCoreMat = new THREE.MeshBasicMaterial({
          color: 0x00e5ff,
          wireframe: true,
          transparent: true,
          opacity: 0.55,
        })
        const innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat)
        rootGroup.add(innerCore)

        // Outer Geodesic Security Shield
        const shieldGeo = new THREE.IcosahedronGeometry(2.05, 1)
        const shieldMat = new THREE.MeshPhongMaterial({
          color: 0x00e5ff,
          emissive: 0x00363d,
          transparent: true,
          opacity: 0.16,
          shininess: 90,
          side: THREE.DoubleSide,
        })
        const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat)
        rootGroup.add(shieldMesh)

        const shieldWire = new THREE.LineSegments(
          new THREE.EdgesGeometry(shieldGeo),
          new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.55 })
        )
        rootGroup.add(shieldWire)

        // Rotating Neural Orbital Rings
        const ringGeo = new THREE.TorusGeometry(2.55, 0.015, 8, 96)
        const ring1 = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.45 })
        )
        ring1.rotation.x = Math.PI / 3
        const ring2 = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.45 })
        )
        ring2.rotation.y = Math.PI / 3
        rootGroup.add(ring1)
        rootGroup.add(ring2)

        // Red Malicious Prompt Particles Being Deflected by Cyan Shield
        const threatParticles: THREE.Mesh[] = []
        const pGeo = new THREE.SphereGeometry(0.065, 8, 8)
        for (let i = 0; i < 18; i++) {
          const pMat = new THREE.MeshBasicMaterial({ color: 0xef4444 })
          const pMesh = new THREE.Mesh(pGeo, pMat)
          const angle = (i / 18) * Math.PI * 2
          const yOff = (Math.random() - 0.5) * 2.6
          const dist = 3.4 + Math.random() * 1.5
          pMesh.position.set(Math.cos(angle) * dist, yOff, Math.sin(angle) * dist)
          pMesh.userData = { angle, yOff, dist, speed: 0.02 + Math.random() * 0.015 }
          rootGroup.add(pMesh)
          threatParticles.push(pMesh)
        }

        let targetRotX = 0
        let targetRotY = 0
        let blockedCount = 1428

        const handleMouseMove = (e: MouseEvent) => {
          const rect = container.getBoundingClientRect()
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
          targetRotY = nx * 0.6
          targetRotX = ny * 0.35
        }
        container.addEventListener('mousemove', handleMouseMove)

        const handleResize = () => {
          if (!container || !renderer) return
          const w = container.clientWidth || 600
          const h = container.clientHeight || 460
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
        window.addEventListener('resize', handleResize)

        const animate = () => {
          animationId = requestAnimationFrame(animate)
          if (!prefersReducedMotion) {
            brainMesh.rotation.y += 0.006
            brainMesh.rotation.x += 0.002
            innerCore.rotation.y -= 0.01
            shieldMesh.rotation.y -= 0.003
            shieldWire.rotation.y -= 0.003
            ring1.rotation.z += 0.004
            ring2.rotation.z -= 0.005

            for (let i = 0; i < threatParticles.length; i++) {
              const p = threatParticles[i]
              p.userData.dist -= p.userData.speed
              if (p.userData.dist <= 2.15) {
                p.userData.dist = 3.8 + Math.random() * 1.2
                p.userData.angle = Math.random() * Math.PI * 2
                blockedCount += 1
                if (onDeflect && blockedCount % 3 === 0) {
                  onDeflect(blockedCount)
                }
              }
              p.position.set(
                Math.cos(p.userData.angle) * p.userData.dist,
                p.userData.yOff * (p.userData.dist / 3.5),
                Math.sin(p.userData.angle) * p.userData.dist
              )
            }
          }

          rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.05
          rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.05
          renderer?.render(scene, camera)
        }
        animate()

        return () => {
          cancelAnimationFrame(animationId)
          container.removeEventListener('mousemove', handleMouseMove)
          window.removeEventListener('resize', handleResize)
          renderer?.dispose()
        }
      } else {
        // Compact 3D Neural Firewall Shield (Live Attack Simulator)
        const light1 = new THREE.PointLight(0x00e5ff, 2.2, 20)
        light1.position.set(3, 3, 4)
        scene.add(light1)
        const light2 = new THREE.PointLight(0x8b5cf6, 1.8, 20)
        light2.position.set(-3, -2, 3)
        scene.add(light2)

        const shieldGeo = new THREE.OctahedronGeometry(1.45, 1)
        const shieldMat = new THREE.MeshPhongMaterial({
          color: 0x00e5ff,
          emissive: 0x00363d,
          transparent: true,
          opacity: 0.25,
        })
        const shield = new THREE.Mesh(shieldGeo, shieldMat)
        scene.add(shield)

        const wire = new THREE.LineSegments(
          new THREE.EdgesGeometry(shieldGeo),
          new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.85 })
        )
        scene.add(wire)

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.85, 0.025, 8, 64),
          new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.65 })
        )
        ring.rotation.x = Math.PI / 3
        scene.add(ring)

        const handleResize = () => {
          if (!container || !renderer) return
          const w = container.clientWidth || 260
          const h = container.clientHeight || 240
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
        window.addEventListener('resize', handleResize)

        const animate = () => {
          animationId = requestAnimationFrame(animate)
          if (!prefersReducedMotion) {
            shield.rotation.y += 0.012
            wire.rotation.y += 0.012
            ring.rotation.z -= 0.01
          }
          renderer?.render(scene, camera)
        }
        animate()

        return () => {
          cancelAnimationFrame(animationId)
          window.removeEventListener('resize', handleResize)
          renderer?.dispose()
        }
      }
    } catch {
      // Graceful fallback if WebGL is unavailable
      return undefined
    }
  }, [variant, onDeflect])

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  )
}
