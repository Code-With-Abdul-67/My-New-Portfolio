import type { MotionValue } from 'framer-motion'
import * as THREE from 'three'
import type { HeroInput } from '@/lib/heroBus'
import { charKeyId, emitHeroInput, onHeroKeyPress } from '@/lib/heroBus'
import { playKeyClick, unlockHeroAudio } from '@/lib/keySound'
import { isSoftwareWebGL, type DeviceProfile } from '@/lib/perf'
import { stageBus } from '@/lib/stage-bus'
import { getTheme, subscribeTheme } from '@/lib/theme'

interface KeyDef {
  label: string
  sub?: string
  w: number
  dark?: boolean
}

type HeroKeyKind = 'char' | 'space' | 'enter' | 'backspace' | 'none'

interface HeroKeyIdentity {
  id: string
  kind: HeroKeyKind
  value: string
}

interface KeyHandle extends HeroKeyIdentity {
  rowIdx: number
  body: THREE.Mesh
  top: THREE.Mesh
  bodyY: number
  topY: number
  topMat: THREE.ShaderMaterial
  press: number
  target: number
  pressedAt: number
  releaseAt: number
}

const KEY_ROWS: { zOffset: number; keys: KeyDef[] }[] = [
  {
    zOffset: 0.0,
    keys: [
      { label: 'ESC', w: 1, dark: true },
      { label: 'F1', w: 1 },
      { label: 'F2', w: 1 },
      { label: 'F3', w: 1 },
      { label: 'F4', w: 1 },
      { label: 'F5', w: 1, dark: true },
      { label: 'F6', w: 1, dark: true },
      { label: 'F7', w: 1, dark: true },
      { label: 'F8', w: 1, dark: true },
      { label: 'F9', w: 1 },
      { label: 'F10', w: 1 },
      { label: 'F11', w: 1 },
      { label: 'F12', w: 1 },
      { label: 'DEL', w: 1.5, dark: true },
    ],
  },
  {
    zOffset: 1.18,
    keys: [
      { label: '`', sub: '~', w: 1, dark: true },
      { label: '1', sub: '!', w: 1 },
      { label: '2', sub: '@', w: 1 },
      { label: '3', sub: '#', w: 1 },
      { label: '4', sub: '$', w: 1 },
      { label: '5', sub: '%', w: 1 },
      { label: '6', sub: '^', w: 1 },
      { label: '7', sub: '&', w: 1 },
      { label: '8', sub: '*', w: 1 },
      { label: '9', sub: '(', w: 1 },
      { label: '0', sub: ')', w: 1 },
      { label: '-', sub: '_', w: 1 },
      { label: '=', sub: '+', w: 1 },
      { label: 'BKSP', w: 1.5, dark: true },
    ],
  },
  {
    zOffset: 2.22,
    keys: [
      { label: 'TAB', w: 1.45, dark: true },
      { label: 'Q', w: 1 },
      { label: 'W', w: 1 },
      { label: 'E', w: 1 },
      { label: 'R', w: 1 },
      { label: 'T', w: 1 },
      { label: 'Y', w: 1 },
      { label: 'U', w: 1 },
      { label: 'I', w: 1 },
      { label: 'O', w: 1 },
      { label: 'P', w: 1 },
      { label: '[', sub: '{', w: 1 },
      { label: ']', sub: '}', w: 1 },
      { label: '\\', sub: '|', w: 1.05, dark: true },
    ],
  },
  {
    zOffset: 3.26,
    keys: [
      { label: 'CAPS', w: 1.75, dark: true },
      { label: 'A', w: 1 },
      { label: 'S', w: 1 },
      { label: 'D', w: 1 },
      { label: 'F', w: 1 },
      { label: 'G', w: 1 },
      { label: 'H', w: 1 },
      { label: 'J', w: 1 },
      { label: 'K', w: 1 },
      { label: 'L', w: 1 },
      { label: ';', sub: ':', w: 1 },
      { label: "'", sub: '"', w: 1 },
      { label: 'ENTER', w: 1.75, dark: true },
    ],
  },
  {
    zOffset: 4.3,
    keys: [
      { label: 'SHIFT', w: 2.2, dark: true },
      { label: 'Z', w: 1 },
      { label: 'X', w: 1 },
      { label: 'C', w: 1 },
      { label: 'V', w: 1 },
      { label: 'B', w: 1 },
      { label: 'N', w: 1 },
      { label: 'M', w: 1 },
      { label: ',', sub: '<', w: 1 },
      { label: '.', sub: '>', w: 1 },
      { label: '/', sub: '?', w: 1 },
      { label: 'SHIFT', w: 1.3, dark: true },
      { label: '↑', w: 1, dark: true },
    ],
  },
  {
    zOffset: 5.34,
    keys: [
      { label: 'CTRL', w: 1.25, dark: true },
      { label: 'OPT', w: 1.15, dark: true },
      { label: 'CMD', w: 1.25, dark: true },
      { label: '', w: 5.85 },
      { label: 'CMD', w: 1.0, dark: true },
      { label: 'FN', w: 1.0, dark: true },
      { label: '←', w: 1, dark: true },
      { label: '↓', w: 1, dark: true },
      { label: '→', w: 1, dark: true },
    ],
  },
]

const DECK_UNITS_X = 14.5
const UNIT_SIZE = 0.54
const KEY_GAP = 0.048
const DECK_W = DECK_UNITS_X * UNIT_SIZE
const DECK_D = 6.38 * UNIT_SIZE

function createHalftoneMaterial(options: {
  map?: THREE.Texture | null
  baseTone?: number
  cellSize?: number
  fadeTop?: boolean
  dpr?: number
}): THREE.ShaderMaterial {
  const { map = null, baseTone = 1.0, cellSize = 3.85, fadeTop = false, dpr = 1 } = options

  return new THREE.ShaderMaterial({
    transparent: fadeTop,
    uniforms: {
      uMap: { value: map },
      uHasMap: { value: map ? 1.0 : 0.0 },
      uBaseTone: { value: baseTone },
      uCellSize: { value: cellSize * Math.min(dpr, 1.5) },
      uFadeTop: { value: fadeTop ? 1.0 : 0.0 },
      uPress: { value: 0.0 },
      uRippleOrigin: { value: new THREE.Vector3(0, 0, 0) },
      uRippleTime: { value: 99.0 },
      uLight1: { value: new THREE.Vector3(-0.48, 0.85, 0.52).normalize() },
      uLight2: { value: new THREE.Vector3(0.75, 0.35, -0.55).normalize() },
      uColorDark: { value: new THREE.Color('#090C05') },
      uColorLime: { value: new THREE.Color('#C8FF00') },
      uColorBright: { value: new THREE.Color('#EAFF7A') },
      uLightMode: { value: getTheme() === 'light' ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mvPos = viewMatrix * worldPos;
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform float uBaseTone;
      uniform float uCellSize;
      uniform float uFadeTop;
      uniform float uPress;
      uniform vec3 uRippleOrigin;
      uniform float uRippleTime;
      uniform vec3 uLight1;
      uniform vec3 uLight2;
      uniform vec3 uColorDark;
      uniform vec3 uColorLime;
      uniform vec3 uColorBright;
      uniform float uLightMode;

      varying vec3 vNormalView;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewPos);

        float diff1 = max(dot(N, uLight1), 0.0);
        float diff2 = max(dot(N, uLight2), 0.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

        vec3 H = normalize(uLight1 + V);
        float spec = pow(max(dot(N, H), 0.0), 24.0);

        float lum = uBaseTone * (0.20 + 0.72 * diff1 + 0.24 * diff2) + spec * 0.26 + fresnel * 0.14;

        float inkFactor = 1.0;
        if (uHasMap > 0.5) {
          vec4 tex = texture2D(uMap, vUv);
          inkFactor = tex.r;
          lum = lum * (0.14 + 0.86 * inkFactor);
        }

        float waveDist = length(vWorldPos.xz - uRippleOrigin.xz);
        float waveRing = exp(-pow((waveDist - uRippleTime * 6.5) * 2.2, 2.0)) * exp(-uRippleTime * 2.8);
        lum = clamp(lum * (1.0 + uPress * 0.65) + waveRing * 0.62, 0.0, 1.42);

        mat2 rot = mat2(0.70710678, -0.70710678, 0.70710678, 0.70710678);
        vec2 gridPos = (rot * gl_FragCoord.xy) / uCellSize;
        vec2 cell = fract(gridPos) - 0.5;
        float dist = length(cell);

        float aa = 0.085;

        // Dark Edition ("Obsidian Field"): luminous Acid-Lime dots on matte carbon
        float darkRadius = clamp(sqrt(max(lum, 0.0)) * 0.62, 0.04, 0.68);
        float darkDotMask = 1.0 - smoothstep(darkRadius - aa, darkRadius + aa, dist);
        vec3 darkDotColor = mix(uColorLime, uColorBright, smoothstep(0.60, 1.05, lum));
        vec3 darkBaseFill = mix(uColorDark, uColorLime * 0.34, smoothstep(0.55, 1.0, lum) * inkFactor);
        vec3 darkColor = mix(darkBaseFill, darkDotColor, darkDotMask);
        darkColor += uColorBright * waveRing * 0.22 * inkFactor;
        if (uHasMap > 0.5) {
          darkColor = mix(uColorDark * 0.55, darkColor, smoothstep(0.18, 0.55, inkFactor));
        }

        // Light Edition ("Terracotta Clay"): Retro IBM sandstone beige + Espresso ink halftone + Vermilion ripples
        float shadowAmt = clamp(1.12 - lum * 0.90, 0.0, 1.0);
        float lightRadius = clamp(sqrt(shadowAmt) * 0.56, 0.04, 0.63);
        float lightDotMask = 1.0 - smoothstep(lightRadius - aa, lightRadius + aa, dist);
        vec3 claySurface = mix(vec3(0.76, 0.71, 0.63), vec3(0.93, 0.89, 0.82), smoothstep(0.18, 0.95, lum));
        vec3 clayDotInk = mix(vec3(0.11, 0.09, 0.07), vec3(0.62, 0.18, 0.10), smoothstep(0.50, 0.96, lum));
        vec3 lightColor = mix(claySurface, clayDotInk, lightDotMask * 0.80);
        lightColor = mix(lightColor, vec3(0.86, 0.22, 0.12), clamp((waveRing * 0.70 + uPress * 0.48) * inkFactor, 0.0, 0.88));
        if (uHasMap > 0.5) {
          lightColor = mix(vec3(0.10, 0.08, 0.06), lightColor, smoothstep(0.18, 0.55, inkFactor));
        }

        vec3 finalColor = mix(darkColor, lightColor, uLightMode);

        float alpha = 1.0;
        if (uFadeTop > 0.5) {
          alpha = 1.0 - smoothstep(0.16, 0.92, vUv.x);
          if (alpha < 0.02) discard;
        }

        gl_FragColor = vec4(finalColor, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

function createKeycapTopTexture(def: KeyDef, widthU: number, texRes: number): THREE.CanvasTexture {
  const aspect = Math.max(1, widthU)
  const w = Math.round(texRes * Math.min(aspect, 2.2))
  const h = texRes
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const scale = texRes / 128

  ctx.fillStyle = def.dark ? '#9A9A9A' : '#FFFFFF'
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = '#181818'
  ctx.lineWidth = 10 * scale
  ctx.strokeRect(5 * scale, 5 * scale, w - 10 * scale, h - 10 * scale)

  ctx.strokeStyle = def.dark ? '#C0C0C0' : '#FFFFFF'
  ctx.lineWidth = 3 * scale
  ctx.strokeRect(14 * scale, 14 * scale, w - 28 * scale, h - 28 * scale)

  ctx.fillStyle = '#0D0D0D'
  ctx.textBaseline = 'middle'

  if (def.sub) {
    ctx.font = `700 ${Math.round(26 * scale)}px "JetBrains Mono", monospace`
    ctx.textAlign = 'left'
    ctx.fillText(def.sub, 24 * scale, 38 * scale)
    ctx.font = `800 ${Math.round(42 * scale)}px "JetBrains Mono", monospace`
    ctx.fillText(def.label, 26 * scale, 82 * scale)
  } else if (def.label) {
    const isShort = def.label.length <= 1
    ctx.font = isShort
      ? `800 ${Math.round(56 * scale)}px "Manrope", sans-serif`
      : def.label.length <= 3
        ? `700 ${Math.round(32 * scale)}px "JetBrains Mono", monospace`
        : `700 ${Math.round(24 * scale)}px "JetBrains Mono", monospace`
    ctx.textAlign = 'center'
    ctx.fillText(def.label, w / 2, h / 2 + 2 * scale)
  } else {
    ctx.fillStyle = '#333333'
    ctx.fillRect(w * 0.25, h * 0.56, w * 0.5, 6 * scale)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 2
  tex.colorSpace = THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}

class CoiledCableCurve extends THREE.Curve<THREE.Vector3> {
  private pStart: THREE.Vector3
  private pCoilStart: THREE.Vector3
  private pCoilEnd: THREE.Vector3
  private turns: number
  private coilRadius: number

  constructor(
    pStart: THREE.Vector3,
    pCoilStart: THREE.Vector3,
    pCoilEnd: THREE.Vector3,
    turns = 26,
    coilRadius = 0.27,
  ) {
    super()
    this.pStart = pStart
    this.pCoilStart = pCoilStart
    this.pCoilEnd = pCoilEnd
    this.turns = turns
    this.coilRadius = coilRadius
  }

  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const target = optionalTarget
    if (t < 0.2) {
      const u = t / 0.2
      const ctrl = new THREE.Vector3(
        this.pStart.x - 0.85,
        this.pStart.y + 0.55,
        (this.pStart.z + this.pCoilStart.z) * 0.5 - 0.4,
      )
      const oneMinus = 1 - u
      return target.set(
        oneMinus * oneMinus * this.pStart.x +
          2 * oneMinus * u * ctrl.x +
          u * u * this.pCoilStart.x,
        oneMinus * oneMinus * this.pStart.y +
          2 * oneMinus * u * ctrl.y +
          u * u * this.pCoilStart.y,
        oneMinus * oneMinus * this.pStart.z +
          2 * oneMinus * u * ctrl.z +
          u * u * this.pCoilStart.z,
      )
    }

    const u = (t - 0.2) / 0.8
    const axis = new THREE.Vector3().subVectors(this.pCoilEnd, this.pCoilStart)
    const dir = axis.clone().normalize()
    const upRef = new THREE.Vector3(0, 1, 0)
    const side1 = new THREE.Vector3().crossVectors(dir, upRef).normalize()
    const side2 = new THREE.Vector3().crossVectors(side1, dir).normalize()
    const center = new THREE.Vector3().copy(this.pCoilStart).addScaledVector(axis, u)
    const angle = u * this.turns * Math.PI * 2
    const env = Math.min(1, Math.sin(u * Math.PI) * 5.2 + 0.15)
    const r = this.coilRadius * env

    return target
      .copy(center)
      .addScaledVector(side1, Math.cos(angle) * r)
      .addScaledVector(side2, Math.sin(angle) * r)
  }
}

function keyIdentity(def: KeyDef, rowIdx: number, keyIdx: number): HeroKeyIdentity {
  if (!def.label) return { id: 'key-space', kind: 'space', value: ' ' }
  if (def.label === 'BKSP') return { id: 'key-bksp', kind: 'backspace', value: '' }
  if (def.label === 'ENTER') return { id: 'key-enter', kind: 'enter', value: '\n' }
  if (def.label.length === 1) {
    const id = charKeyId(def.label)
    if (id) return { id, kind: 'char', value: def.label.toLowerCase() }
  }
  return { id: `k-${rowIdx}-${keyIdx}`, kind: 'none', value: '' }
}

const inputFor = (key: HeroKeyIdentity): HeroInput | null => {
  if (key.kind === 'space') return { kind: 'char', value: ' ' }
  if (key.kind === 'backspace') return { kind: 'backspace' }
  if (key.kind === 'enter') return { kind: 'enter' }
  if (key.kind === 'char') return { kind: 'char', value: key.value }
  return null
}

/**
 * Code-split, low-end-optimized Three.js 3D Halftone Mechanical Keyboard mount.
 * Pauses automatically at 0% GPU when scrolled offscreen or tab is hidden.
 */
export function mountKeyboardScene(opts: {
  container: HTMLDivElement
  profile: DeviceProfile
  prefersReduced: boolean
  smoothX: MotionValue<number>
  smoothY: MotionValue<number>
}): (() => void) | null {
  const { container, profile, prefersReduced, smoothX, smoothY } = opts

  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: profile.initialTier === 0,
      alpha: true,
      powerPreference: profile.lowPower ? 'low-power' : 'high-performance',
    })
  } catch {
    return null
  }

  const gl = renderer.getContext()
  if (gl && isSoftwareWebGL(gl)) {
    renderer.dispose()
    return null
  }

  const dpr = Math.min(window.devicePixelRatio || 1, profile.initialTier >= 1 ? 1 : profile.dprCap)
  const texRes = profile.initialTier >= 2 ? 64 : profile.initialTier === 1 ? 96 : 128
  const cableSegs = profile.initialTier >= 2 ? 120 : profile.initialTier === 1 ? 180 : 320

  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x000000, 0)
  renderer.setSize(container.clientWidth || 800, container.clientHeight || 480)
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(
    34,
    (container.clientWidth || 800) / Math.max(container.clientHeight || 480, 1),
    0.1,
    100,
  )
  camera.position.set(0, 0.35, 13.8)

  const rootGroup = new THREE.Group()
  scene.add(rootGroup)

  const baseRotY = -0.24
  rootGroup.rotation.set(0.72, baseRotY, 0.42)
  rootGroup.position.set(-0.35, -0.35, 0)

  const materials: THREE.ShaderMaterial[] = []
  const geometries: THREE.BufferGeometry[] = []
  const textures: THREE.Texture[] = []

  const registerMat = (m: THREE.ShaderMaterial) => {
    materials.push(m)
    return m
  }
  const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g)
    return g
  }

  const chassisMat = registerMat(createHalftoneMaterial({ baseTone: 0.92, cellSize: 3.75, dpr }))
  const plateMat = registerMat(createHalftoneMaterial({ baseTone: 0.14, cellSize: 3.4, dpr }))
  const keySideLightMat = registerMat(
    createHalftoneMaterial({ baseTone: 0.88, cellSize: 3.65, dpr }),
  )
  const keySideDarkMat = registerMat(
    createHalftoneMaterial({ baseTone: 0.36, cellSize: 3.65, dpr }),
  )
  const cableMat = registerMat(createHalftoneMaterial({ baseTone: 0.96, cellSize: 3.4, dpr }))
  const connectorMat = registerMat(createHalftoneMaterial({ baseTone: 0.78, cellSize: 3.2, dpr }))
  const upperCableMat = registerMat(
    createHalftoneMaterial({ baseTone: 0.82, cellSize: 3.3, fadeTop: true, dpr }),
  )

  const outerW = DECK_W + 0.62
  const outerD = DECK_D + 0.64
  const caseH = 0.54

  const caseMesh = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(outerW, caseH, outerD)),
    chassisMat,
  )
  caseMesh.position.set(0, -caseH / 2, 0)
  rootGroup.add(caseMesh)

  const lipMesh = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(outerW + 0.14, 0.18, outerD + 0.16)),
    chassisMat,
  )
  lipMesh.position.set(0, -caseH - 0.05, 0)
  rootGroup.add(lipMesh)

  const plateMesh = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(DECK_W + 0.16, 0.08, DECK_D + 0.18)),
    plateMat,
  )
  plateMesh.position.set(0, 0.01, 0)
  rootGroup.add(plateMesh)

  const rimH = 0.14
  const rimThick = 0.24
  const frontRim = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(outerW, rimH, rimThick)),
    chassisMat,
  )
  frontRim.position.set(0, rimH / 2, outerD / 2 - rimThick / 2)
  rootGroup.add(frontRim)

  const backRim = frontRim.clone()
  backRim.position.z = -(outerD / 2 - rimThick / 2)
  rootGroup.add(backRim)

  const leftRim = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(rimThick, rimH, outerD)),
    chassisMat,
  )
  leftRim.position.set(-(outerW / 2 - rimThick / 2), rimH / 2, 0)
  rootGroup.add(leftRim)

  const rightRim = leftRim.clone()
  rightRim.position.x = outerW / 2 - rimThick / 2
  rootGroup.add(rightRim)

  const startX = -DECK_W / 2
  const startZ = -DECK_D / 2
  const keyHandles: KeyHandle[] = []
  const keyHandleById = new Map<string, KeyHandle>()

  KEY_ROWS.forEach((row, rowIdx) => {
    let cursorX = 0
    const keyZ = startZ + (row.zOffset + 0.5) * UNIT_SIZE
    const keyH = rowIdx === 0 ? 0.36 : rowIdx === 1 ? 0.34 : rowIdx === 2 ? 0.3 : 0.27

    row.keys.forEach((key, keyIdx) => {
      const kw = key.w * UNIT_SIZE - KEY_GAP
      const kd = UNIT_SIZE - KEY_GAP
      const keyX = startX + (cursorX + key.w / 2) * UNIT_SIZE
      const bodyY = 0.04 + keyH / 2

      const bodyMesh = new THREE.Mesh(
        registerGeo(new THREE.BoxGeometry(kw, keyH, kd)),
        key.dark ? keySideDarkMat : keySideLightMat,
      )
      bodyMesh.position.set(keyX, bodyY, keyZ)
      rootGroup.add(bodyMesh)

      const tex = createKeycapTopTexture(key, key.w, texRes)
      textures.push(tex)
      const topMat = registerMat(
        createHalftoneMaterial({
          map: tex,
          baseTone: key.dark ? 0.56 : 1.08,
          cellSize: 3.35,
          dpr,
        }),
      )
      const topY = 0.04 + keyH + 0.004
      const topMesh = new THREE.Mesh(
        registerGeo(new THREE.PlaneGeometry(kw * 0.94, kd * 0.92)),
        topMat,
      )
      topMesh.rotation.x = -Math.PI / 2
      topMesh.position.set(keyX, topY, keyZ)
      rootGroup.add(topMesh)

      const handle: KeyHandle = {
        ...keyIdentity(key, rowIdx, keyIdx),
        rowIdx,
        body: bodyMesh,
        top: topMesh,
        bodyY,
        topY,
        topMat,
        press: 0,
        target: 0,
        pressedAt: 0,
        releaseAt: 0,
      }
      keyHandles.push(handle)
      keyHandleById.set(handle.id, handle)
      cursorX += key.w
    })
  })

  const usbHousing = new THREE.Mesh(
    registerGeo(new THREE.BoxGeometry(0.42, 0.22, 0.56)),
    connectorMat,
  )
  usbHousing.position.set(-outerW * 0.32, -0.08, -outerD / 2 - 0.26)
  rootGroup.add(usbHousing)

  const coilStart = new THREE.Vector3(-outerW * 0.44, 0.28, -outerD / 2 - 1.52)
  const coilEnd = new THREE.Vector3(outerW * 0.08, 0.32, -outerD / 2 - 1.58)
  const cableCurve = new CoiledCableCurve(
    new THREE.Vector3(-outerW * 0.32, -0.08, -outerD / 2 - 0.52),
    coilStart,
    coilEnd,
    26,
    0.27,
  )
  rootGroup.add(
    new THREE.Mesh(
      registerGeo(new THREE.TubeGeometry(cableCurve, cableSegs, 0.068, 10, false)),
      cableMat,
    ),
  )

  const aviatorBase = new THREE.Vector3(outerW * 0.08, 0.32, -outerD / 2 - 1.58)
  const aviatorDir = new THREE.Vector3(-0.34, 0.25, -0.9).normalize()

  const connectorGroup = new THREE.Group()
  connectorGroup.position.copy(aviatorBase).addScaledVector(aviatorDir, 0.58)
  connectorGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aviatorDir)

  const seg1 = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(0.145, 0.145, 0.46, 16)),
    connectorMat,
  )
  seg1.position.y = -0.3
  connectorGroup.add(seg1)

  const collar = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(0.195, 0.195, 0.22, 16)),
    cableMat,
  )
  collar.position.y = 0.02
  connectorGroup.add(collar)

  const seg2 = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(0.135, 0.15, 0.52, 16)),
    connectorMat,
  )
  seg2.position.y = 0.38
  connectorGroup.add(seg2)

  const strainRelief = new THREE.Mesh(
    registerGeo(new THREE.CylinderGeometry(0.082, 0.11, 0.26, 12)),
    chassisMat,
  )
  strainRelief.position.y = 0.75
  connectorGroup.add(strainRelief)
  rootGroup.add(connectorGroup)

  const leadCurve = new THREE.LineCurve3(
    coilEnd,
    aviatorBase.clone().addScaledVector(aviatorDir, 0.25),
  )
  rootGroup.add(
    new THREE.Mesh(registerGeo(new THREE.TubeGeometry(leadCurve, 10, 0.068, 8, false)), cableMat),
  )

  const upperStart = aviatorBase.clone().addScaledVector(aviatorDir, 1.38)
  const upperEnd = upperStart.clone().addScaledVector(aviatorDir, 3.8)
  const upperCurve = new THREE.LineCurve3(upperStart, upperEnd)
  rootGroup.add(
    new THREE.Mesh(
      registerGeo(new THREE.TubeGeometry(upperCurve, 20, 0.072, 10, false)),
      upperCableMat,
    ),
  )

  const rippleOrigin = new THREE.Vector3(0, 0, 0)
  const tempWorld = new THREE.Vector3()
  let rippleTime = 99.0

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const keyTops = keyHandles.map((handle) => handle.top)

  const triggerRippleFromKey = (handle: KeyHandle) => {
    handle.top.getWorldPosition(tempWorld)
    rippleOrigin.copy(tempWorld)
    rippleTime = 0.0
  }

  const pressKeyById = (id: string, withSound: boolean, hold = false): void => {
    const handle = keyHandleById.get(id)
    if (!handle) return
    handle.target = 1
    handle.pressedAt = performance.now()
    handle.releaseAt = hold ? Infinity : handle.pressedAt + 120
    triggerRippleFromKey(handle)
    if (withSound) playKeyClick('down', 1)
  }

  const releaseKeyById = (id: string): void => {
    const handle = keyHandleById.get(id)
    if (!handle || handle.target !== 1) return
    handle.releaseAt = Math.max(handle.pressedAt + 70, performance.now())
  }

  const updatePointer = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  }

  const findKey = (): KeyHandle | null => {
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(keyTops, false)[0]
    if (!hit) return null
    return keyHandles.find((handle) => handle.top === hit.object) ?? null
  }

  const handlePointerDown = (e: PointerEvent) => {
    updatePointer(e)
    const handle = findKey()
    if (!handle) return
    unlockHeroAudio()
    pressKeyById(handle.id, true, true)
    const input = inputFor(handle)
    if (input) emitHeroInput(input)
  }

  const handlePointerUp = () => {
    for (const handle of keyHandles) {
      if (handle.target === 1) {
        handle.releaseAt = Math.max(handle.pressedAt + 90, performance.now())
      }
    }
  }

  renderer.domElement.addEventListener('pointerdown', handlePointerDown)
  renderer.domElement.addEventListener('pointerup', handlePointerUp)
  renderer.domElement.addEventListener('pointerleave', handlePointerUp)
  renderer.domElement.addEventListener('pointercancel', handlePointerUp)

  let inView = true
  let preloaderReady = false
  let disposed = false
  let rafId = 0

  const stopLoop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  const startLoop = () => {
    if (!disposed && preloaderReady && !rafId && inView && !document.hidden) {
      lastRenderMs = 0
      fpsFrames = 0
      fpsWindowStart = performance.now()
      rafId = window.requestAnimationFrame(animate)
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting)
      if (inView) startLoop()
      else stopLoop()
    },
    { rootMargin: '160px 0px' },
  )
  io.observe(container)

  const onVisibilityChange = () => {
    if (document.hidden) stopLoop()
    else startLoop()
  }
  document.addEventListener('visibilitychange', onVisibilityChange)

  const keyIdFromEvent = (event: KeyboardEvent): string | null => {
    if (event.key === 'Enter') return 'key-enter'
    if (event.key === 'Backspace') return 'key-bksp'
    if (event.key === ' ') return 'key-space'
    if (event.key.length === 1) return charKeyId(event.key.toLowerCase())
    return null
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!inView) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target as HTMLElement | null
    if (target) {
      const tag = target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
        return
      }
      if ((event.key === 'Enter' || event.key === ' ') && target.closest('button, a')) return
    }

    let input: HeroInput | null = null
    if (event.key === 'Enter') input = { kind: 'enter' }
    else if (event.key === 'Backspace') input = { kind: 'backspace' }
    else if (event.key === ' ') input = { kind: 'char', value: ' ' }
    else if (event.key.length === 1) input = { kind: 'char', value: event.key.toLowerCase() }
    if (!input) return

    if (event.key === 'Backspace' || event.key === ' ') event.preventDefault()

    unlockHeroAudio()
    const id = keyIdFromEvent(event)
    if (id) pressKeyById(id, true)
    emitHeroInput(input)
  }

  const handleKeyUp = (event: KeyboardEvent) => {
    const id = keyIdFromEvent(event)
    if (id) releaseKeyById(id)
  }

  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)

  const unsubscribePress = onHeroKeyPress((keyId, kind) => {
    if (kind === 'down') pressKeyById(keyId, true)
  })

  let targetLightMode = getTheme() === 'light' ? 1.0 : 0.0
  let currentLightMode = targetLightMode
  const unsubscribeTheme = subscribeTheme(() => {
    targetLightMode = getTheme() === 'light' ? 1.0 : 0.0
  })

  let baseCamZ = 13.4
  const updateCameraFit = () => {
    const w = container.clientWidth || 800
    const h = Math.max(container.clientHeight || 480, 1)
    renderer.setSize(w, h)
    camera.aspect = w / h

    if (w < 480) {
      baseCamZ = 20.6
      rootGroup.position.set(0, -0.42, 0)
    } else if (w < 768) {
      baseCamZ = 16.8
      rootGroup.position.set(-0.2, -0.4, 0)
    } else if (w >= 1120) {
      baseCamZ = 12.6
      rootGroup.position.set(-0.45, -0.36, 0)
    } else {
      baseCamZ = 13.4
      rootGroup.position.set(-0.45, -0.38, 0)
    }
    camera.position.z = baseCamZ
    camera.lookAt(0, -0.25, 0)
    camera.updateProjectionMatrix()
  }
  updateCameraFit()

  const resizeObserver = new ResizeObserver(updateCameraFit)
  resizeObserver.observe(container)

  const timer = new THREE.Timer()
  timer.connect(document)
  let lastT = 0
  let lastRenderMs = 0
  let prevMx = smoothX.get()
  let prevMy = smoothY.get()
  let prevRippleTime = rippleTime
  let prevSyncedTheme = -1
  let fpsFrames = 0
  let fpsWindowStart = performance.now()
  let adaptiveEcoApplied = false
  let currentDpr = dpr
  let idleFrameIntervalMs = profile.lowPower || profile.initialTier >= 1 ? 33 : 0

  // Paint 1 crisp initial frame immediately behind the preloader curtains so reveal has zero blank flash
  for (const mat of materials) {
    mat.uniforms.uLightMode.value = currentLightMode
  }
  prevSyncedTheme = currentLightMode
  renderer.render(scene, camera)

  void stageBus.whenPreloaderDone(4500).then(() => {
    if (disposed) return
    preloaderReady = true
    startLoop()
  })

  function animate(nowMs: number) {
    rafId = 0
    if (disposed || !inView || document.hidden) return
    rafId = window.requestAnimationFrame(animate)

    const mx = smoothX.get()
    const my = smoothY.get()
    const pointerMoving = Math.abs(mx - prevMx) > 0.0005 || Math.abs(my - prevMy) > 0.0005
    const themeMorphing = Math.abs(targetLightMode - currentLightMode) > 0.002
    const rippleActive = rippleTime < 5.0
    let anyKeyActive = false
    for (const handle of keyHandles) {
      if (handle.press > 0 || handle.target > 0) {
        anyKeyActive = true
        break
      }
    }

    // On balanced / low-power PCs, save GPU cycles during idle float (~30 FPS) while staying full-rate on input
    if (
      idleFrameIntervalMs > 0 &&
      !pointerMoving &&
      !themeMorphing &&
      !rippleActive &&
      !anyKeyActive &&
      lastRenderMs > 0 &&
      nowMs - lastRenderMs < idleFrameIntervalMs
    ) {
      return
    }
    const frameGapMs = lastRenderMs > 0 ? nowMs - lastRenderMs : 16
    lastRenderMs = nowMs
    prevMx = mx
    prevMy = my

    timer.update()
    const t = timer.getElapsed()
    const dt = Math.min(0.05, Math.max(0.001, t - lastT))
    lastT = t

    const floatY = prefersReduced ? 0 : Math.sin(t * 1.15) * 0.1
    const floatRoll = prefersReduced ? 0 : Math.sin(t * 0.85) * 0.018

    const targetRotX = 0.72 + my * 0.24
    const targetRotY = baseRotY + mx * 0.32
    const targetRotZ = 0.42 + floatRoll - mx * 0.05

    rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.1
    rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.1
    rootGroup.rotation.z += (targetRotZ - rootGroup.rotation.z) * 0.1
    rootGroup.position.y = -0.42 + floatY

    if (rippleTime < 5.0) rippleTime = Math.min(5.0, rippleTime + dt)

    if (themeMorphing) {
      currentLightMode += (targetLightMode - currentLightMode) * Math.min(1, dt * 8.5)
    } else {
      currentLightMode = targetLightMode
    }

    const rippleChanged = rippleTime !== prevRippleTime
    const themeChanged = currentLightMode !== prevSyncedTheme
    if (rippleChanged || themeChanged) {
      for (const mat of materials) {
        if (rippleChanged) {
          mat.uniforms.uRippleOrigin.value.copy(rippleOrigin)
          mat.uniforms.uRippleTime.value = rippleTime
        }
        if (themeChanged) {
          mat.uniforms.uLightMode.value = currentLightMode
        }
      }
      prevRippleTime = rippleTime
      prevSyncedTheme = currentLightMode
    }

    if (anyKeyActive) {
      const now = performance.now()
      for (const handle of keyHandles) {
        if (handle.press === 0 && handle.target === 0) continue
        if (handle.target === 1 && now > handle.releaseAt) handle.target = 0
        const ease = handle.target === 1 ? 0.55 : 0.2
        const next = handle.press + (handle.target - handle.press) * ease
        handle.press = Math.abs(next - handle.target) < 0.0015 ? handle.target : next

        const dip = handle.press * 0.12
        handle.body.position.y = handle.bodyY - dip
        handle.top.position.y = handle.topY - dip
        handle.top.scale.setScalar(1 - handle.press * 0.05)
        handle.topMat.uniforms.uPress.value = handle.press
      }
    }

    renderer.render(scene, camera)

    // Runtime low-FPS eco tuner: steps down WebGL DPR + disables expensive page blurs while KEEPING the 3D keyboard!
    if (!adaptiveEcoApplied && frameGapMs < 250) {
      fpsFrames += 1
      const fpsElapsed = nowMs - fpsWindowStart
      if (fpsElapsed >= 3000) {
        const measuredFps = (fpsFrames * 1000) / fpsElapsed
        fpsFrames = 0
        fpsWindowStart = nowMs
        if (measuredFps < 20) {
          adaptiveEcoApplied = true
          idleFrameIntervalMs = 33
          if (currentDpr > 0.75) {
            currentDpr = 0.75
            renderer.setPixelRatio(currentDpr)
          }
          document.documentElement.dataset.perf = 'low'
        }
      }
    }
  }

  return () => {
    disposed = true
    stopLoop()
    io.disconnect()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    resizeObserver.disconnect()
    timer.dispose()
    renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
    renderer.domElement.removeEventListener('pointerup', handlePointerUp)
    renderer.domElement.removeEventListener('pointerleave', handlePointerUp)
    renderer.domElement.removeEventListener('pointercancel', handlePointerUp)
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
    unsubscribePress()
    unsubscribeTheme()
    for (const g of geometries) g.dispose()
    for (const m of materials) m.dispose()
    for (const tx of textures) tx.dispose()
    renderer.dispose()
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement)
    }
  }
}
