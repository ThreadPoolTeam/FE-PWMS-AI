import {
  CanvasTexture,
  Color,
  ColorManagement,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  ShaderMaterial,
  type Object3D,
} from 'three'

// The approved design mixes colors the way CSS does. Three.js would otherwise mix them
// in linear light, which gives different shades.
ColorManagement.enabled = false

/** WebGL cannot read CSS variables by itself. */
export function readColor(variable: string): Color {
  return new Color(
    getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || '#000000',
  )
}

/** Sides get darker towards the right of the screen, whatever way the building is turned. */
export function sideMaterial(color: Color, shade: Color, opacity = 1): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { color: { value: color }, shade: { value: shade }, opacity: { value: opacity } },
    vertexShader: `
      varying float vRight;
      void main() {
        vRight = (normalize(normalMatrix * normal).x + 1.0) / 2.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform vec3 shade;
      uniform float opacity;
      varying float vRight;
      void main() {
        gl_FragColor = vec4(mix(color, shade, 0.05 + 0.2 * vRight), opacity);
      }`,
    // Pushed back a little, so lines drawn on the surface stay visible.
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
}

export function canvasTexture(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void,
): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width)
  canvas.height = Math.ceil(height)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D is not available')
  draw(context)
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 8
  return texture
}

/** A dot on every corner between floor cells. */
export function zoneTexture(width: number, depth: number): CanvasTexture {
  const cell = Math.min(64, 2048 / Math.max(width, depth))
  return canvasTexture(width * cell, depth * cell, (context) => {
    context.fillStyle = readColor('--pw-map-zone').getStyle()
    context.fillRect(0, 0, width * cell, depth * cell)
    context.fillStyle = readColor('--pw-map-dot').getStyle()
    for (let x = 1; x < width; x++) {
      for (let y = 1; y < depth; y++) {
        context.beginPath()
        context.arc(x * cell, y * cell, cell * 0.05, 0, Math.PI * 2)
        context.fill()
      }
    }
  })
}

export type FlatText = Mesh<PlaneGeometry, MeshBasicMaterial>

/** Text lying flat on the floor or on top of a block. `size` is the font size in cells. */
export function flatText(text: string, size: number, color: Color): FlatText {
  const font = '600 64px "Be Vietnam Pro"'
  const height = 96
  let width = 0
  // Measured first: the canvas must fit the text.
  canvasTexture(1, 1, (context) => {
    context.font = font
    width = Math.ceil(context.measureText(text).width) + 16
  }).dispose()
  const texture = canvasTexture(width, height, (context) => {
    context.font = font
    context.textAlign = 'center'
    context.fillStyle = 'white' // Tinted by the material below.
    context.fillText(text, width / 2, height / 2 + 64 * 0.35)
  })
  const mesh = new Mesh(
    new PlaneGeometry((width * size) / 64, (height * size) / 64).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ map: texture, color, transparent: true, depthWrite: false }),
  )
  mesh.renderOrder = 3
  return mesh
}

/** Removes an object and frees its GPU memory, which JavaScript does not do by itself. */
export function disposeObject(root: Object3D) {
  root.removeFromParent()
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    for (const material of [object.material].flat()) {
      if ('map' in material && material.map) material.map.dispose()
      material.dispose()
    }
  })
}
