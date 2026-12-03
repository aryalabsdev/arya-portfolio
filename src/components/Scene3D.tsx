import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { StaticSculpture } from './StaticSculpture'

interface Vec2Ref {
  current: { x: number; y: number }
}

interface PortalProps {
  scrollRef: { current: number }
  pointerRef: Vec2Ref
}

function makeFrameGeometry(
  outerW: number,
  outerH: number,
  innerW: number,
  innerH: number,
  depth: number,
) {
  const shape = new THREE.Shape()
  shape.moveTo(-outerW / 2, -outerH / 2)
  shape.lineTo(outerW / 2, -outerH / 2)
  shape.lineTo(outerW / 2, outerH / 2)
  shape.lineTo(-outerW / 2, outerH / 2)
  shape.closePath()

  const hole = new THREE.Path()
  hole.moveTo(-innerW / 2, -innerH / 2)
  hole.lineTo(-innerW / 2, innerH / 2)
  hole.lineTo(innerW / 2, innerH / 2)
  hole.lineTo(innerW / 2, -innerH / 2)
  hole.closePath()
  shape.holes.push(hole)

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 1,
    steps: 1,
    curveSegments: 1,
  })
  geometry.center()
  return geometry
}

function Portal({ scrollRef, pointerRef }: PortalProps) {
  const group = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Mesh>(null)
  const core = useRef<THREE.Mesh>(null)
  const { camera } = useThree()

  const outerGeometry = useMemo(() => makeFrameGeometry(4.1, 5.2, 2.9, 4.0, 0.32), [])
  const innerGeometry = useMemo(() => makeFrameGeometry(2.7, 3.8, 2.1, 3.2, 0.14), [])
  const outerEdges = useMemo(() => new THREE.EdgesGeometry(outerGeometry, 24), [outerGeometry])
  const innerEdges = useMemo(() => new THREE.EdgesGeometry(innerGeometry, 24), [innerGeometry])

  useEffect(
    () => () => {
      outerGeometry.dispose()
      innerGeometry.dispose()
      outerEdges.dispose()
      innerEdges.dispose()
    },
    [outerGeometry, innerGeometry, outerEdges, innerEdges],
  )

  useFrame((_, delta) => {
    if (!group.current || !inner.current || !core.current) return
    const scroll = scrollRef.current
    const pointer = pointerRef.current
    const ease = Math.min(1, delta * 3)

    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      -0.32 + scroll * 0.85 + pointer.x * 0.1,
      ease,
    )
    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      0.06 + scroll * 0.14 + pointer.y * 0.06,
      ease,
    )
    group.current.position.y = THREE.MathUtils.lerp(
      group.current.position.y,
      0.25 + scroll * 0.7,
      ease,
    )
    group.current.position.x = THREE.MathUtils.lerp(
      group.current.position.x,
      pointer.x * 0.18,
      ease,
    )

    inner.current.rotation.z += delta * 0.055
    core.current.rotation.y += delta * 0.12

    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 8.6 - scroll * 1.5, ease * 0.7)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.3, ease * 0.7)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, -pointer.y * 0.2, ease * 0.7)
    camera.lookAt(0, 0, 0)
  })

  return (
    <>
      <fog attach="fog" args={['#080808', 9, 22]} />
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[4.5, 6, 5]}
        intensity={2.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={22}
      />
      <directionalLight position={[-5, 2, -3]} intensity={1.8} />
      <pointLight position={[0, 0, 3.5]} intensity={12} distance={12} decay={2} />

      <group ref={group} rotation={[-0.32, 0.06, 0]} position={[0, 0.25, 0]}>
        <mesh geometry={outerGeometry} castShadow receiveShadow>
          <meshStandardMaterial color="#191919" metalness={0.62} roughness={0.38} />
        </mesh>
        <lineSegments geometry={outerEdges}>
          <lineBasicMaterial color="#4a4a4a" transparent opacity={0.55} />
        </lineSegments>

        <mesh ref={inner} geometry={innerGeometry} position={[0, 0, 0.12]} rotation={[0.08, 0.12, 0.2]}>
          <meshStandardMaterial color="#0e0e0e" metalness={0.7} roughness={0.3} />
        </mesh>
        <lineSegments geometry={innerEdges} position={[0, 0, 0.12]} rotation={[0.08, 0.12, 0.2]}>
          <lineBasicMaterial color="#3a3a3a" transparent opacity={0.5} />
        </lineSegments>

        <mesh ref={core} position={[0, 0, -0.1]} castShadow>
          <boxGeometry args={[0.92, 2.5, 0.16]} />
          <meshStandardMaterial color="#242424" metalness={0.78} roughness={0.24} />
        </mesh>
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.1, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#080808" roughness={1} metalness={0} />
      </mesh>
    </>
  )
}

/** Lazy-loaded desktop scene. Rendering stops once the hero scrolls away. */
export function Scene3D() {
  const [active, setActive] = useState(true)
  const [visible, setVisible] = useState(!document.hidden)
  const scrollRef = useRef(0)
  const pointerRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onScroll = () => {
      const height = window.innerHeight || 1
      scrollRef.current = THREE.MathUtils.clamp(window.scrollY / (height * 1.6), 0, 1)
      setActive(window.scrollY < height * 1.9)
    }
    const onPointer = (event: PointerEvent) => {
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointerRef.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    const onVisibility = () => setVisible(!document.hidden)

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  if (!active || !visible) return <StaticSculpture />

  return (
    <Canvas
      camera={{ position: [0, 0, 8.6], fov: 38, near: 0.1, far: 60 }}
      dpr={[1, 1.5]}
      shadows
      frameloop="always"
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor('#080808')
        gl.toneMapping = THREE.ACESFilmicToneMapping
      }}
    >
      <Portal scrollRef={scrollRef} pointerRef={pointerRef} />
    </Canvas>
  )
}
