export type LiquidFrame = {
  /** The resting circle, in CSS pixels of the canvas. */
  center: [number, number]
  radius: number
  /** Seconds. */
  time: number
  /** 0 is a still, sharp edge. 1 is an edge that sways. */
  stir: number
  /** 0 is two separate colors. 1 is fully mixed and faded into the white. */
  blend: number
}

const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`

/* Only the red is drawn. The white is the dialog itself, seen through the transparent parts. */
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float scale;
uniform vec2 center;
uniform float radius;
uniform float time;
uniform float stir;
uniform float blend;
uniform vec3 color;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 at = fract(p);
  at = at * at * (3.0 - 2.0 * at);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), at.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), at.x),
    at.y) * 2.0 - 1.0;
}

vec2 flow(vec2 p, float t) {
  return vec2(noise(p + vec2(0.0, t)), noise(p + vec2(17.3, -t)));
}

void main() {
  vec2 point = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  float reach = max(size.x, size.y);

  // Mixing turns the two colors around the middle, like stirring a cup.
  vec2 arm = point - size * 0.5;
  float turn = blend * 5.0 * exp(-dot(arm, arm) / (reach * reach * 0.12));
  arm = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * arm;
  vec2 from = arm + size * 0.5;

  vec2 place = from / 210.0;
  vec2 drift = flow(place + 0.7 * flow(place * 0.8, time * 0.35), time * 0.55);
  from += drift * (stir * 20.0 + blend * 150.0);

  float inside = radius - distance(from, center);
  float softness = 0.6 + blend * blend * reach * 0.42;
  float red = smoothstep(-softness, softness, inside);
  red *= 1.0 - smoothstep(0.42, 1.0, blend);
  gl_FragColor = vec4(color * red, red);
}`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

/** Draws red flowing into white. Returns nothing where WebGL is missing, such as in tests. */
export function createLiquid(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false })
  const program = gl?.createProgram()
  if (!gl || !program) return
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  if (!vertex || !fragment) return
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)

  // One triangle large enough to cover the canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const places = {
    size: at('size'),
    scale: at('scale'),
    center: at('center'),
    radius: at('radius'),
    time: at('time'),
    stir: at('stir'),
    blend: at('blend'),
  }
  const [red = 0, green = 0, blue = 0] = (
    getComputedStyle(canvas).color.match(/[\d.]+/g) ?? []
  ).map((part) => Number(part) / 255)
  gl.uniform3f(at('color'), red, green, blue)
  // Graphics drivers finish their work on the first drawing, so do it before anyone looks.
  gl.drawArrays(gl.TRIANGLES, 0, 3)

  return {
    /** False once the browser has taken the graphics context away. */
    draw({ center, radius, time, stir, blend }: LiquidFrame): boolean {
      if (gl.isContextLost()) return false
      const { clientWidth: width, clientHeight: height } = canvas
      const scale = Math.min(window.devicePixelRatio, 2)
      const pixels = [Math.round(width * scale), Math.round(height * scale)] as const
      if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
        ;[canvas.width, canvas.height] = pixels
        gl.viewport(0, 0, ...pixels)
      }
      gl.uniform2f(places.size, width, height)
      gl.uniform1f(places.scale, scale)
      gl.uniform2f(places.center, ...center)
      gl.uniform1f(places.radius, radius)
      gl.uniform1f(places.time, time)
      gl.uniform1f(places.stir, stir)
      gl.uniform1f(places.blend, blend)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      return true
    },
  }
}
