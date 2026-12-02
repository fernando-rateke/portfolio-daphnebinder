// Shaders das imagens espelhadas do DOM.
// - curva com a velocidade da rolagem
// - revelação com borda ondulada quando entra na tela
// - zoom, "bolha" e separação de cor (RGB) ao passar o mouse
// - cantos arredondados em pixels, como o border-radius do CSS

export const imageVertex = /* glsl */ `
  uniform float uVel;
  uniform float uHover;
  uniform vec2 uMouse;
  uniform vec2 uSize;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // dobra como papel com a velocidade da rolagem (px)
    p.z -= sin(uv.y * 3.14159) * uVel * 1.6;
    p.y += sin(uv.x * 3.14159) * uVel * 0.5 / max(uSize.y, 1.0);
    // bolha sob o mouse
    float d = distance(uv, uMouse);
    p.z += uHover * 26.0 * smoothstep(0.55, 0.0, d);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

export const imageFragment = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uSize;     // tamanho do plano em px
  uniform vec2 uImg;      // tamanho natural da imagem
  uniform float uRadius;  // px
  uniform float uHover;
  uniform vec2 uMouse;
  uniform float uVel;
  uniform float uReveal;
  uniform float uAlpha;
  uniform float uTime;
  uniform float uPosY;    // 0 = topo, 0.5 = centro (object-position)
  uniform float uZoom;    // zoom extra (parallax)
  uniform float uShift;   // deslocamento vertical extra (parallax)
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  void main() {
    // object-fit: cover
    float rp = uSize.x / uSize.y;
    float ri = uImg.x / uImg.y;
    vec2 s = rp > ri ? vec2(1.0, ri / rp) : vec2(rp / ri, 1.0);
    vec2 uv = vUv;
    uv.y = 1.0 - uv.y;
    uv = (uv - vec2(0.5, 0.0)) * s + vec2(0.5, (1.0 - s.y) * uPosY);
    uv.y = 1.0 - uv.y;

    // revelação: começa com zoom e assenta
    float rev = clamp(uReveal, 0.0, 1.0);
    float z = 1.0 - 0.12 * (1.0 - rev) * (1.0 - rev) - 0.05 * uHover - uZoom;
    uv = (uv - 0.5) * z + 0.5;
    uv.y += uShift;

    // separação de cor com velocidade e mouse
    vec2 dir = vec2(0.0, uVel * 0.0009) + (vUv - uMouse) * 0.012 * uHover;
    float r = texture2D(uTex, uv + dir).r;
    vec2 gb = texture2D(uTex, uv).ga;
    float b = texture2D(uTex, uv - dir).b;
    vec3 col = vec3(r, gb.x, b);

    // brilho suave seguindo o mouse
    col += uHover * 0.08 * smoothstep(0.6, 0.0, distance(vUv, uMouse));

    // cantos arredondados
    vec2 px = (vUv - 0.5) * uSize;
    float sd = roundedBox(px, uSize * 0.5, uRadius);
    float a = 1.0 - smoothstep(-1.0, 0.5, sd);

    // borda ondulada da revelação (de baixo para cima)
    float n = noise(vUv * vec2(6.0, 3.0) + uTime * 0.4) * 0.18;
    float edge = vUv.y * 0.82 + n;
    a *= smoothstep(edge - 0.02, edge + 0.02, rev * 1.2);

    gl_FragColor = vec4(col, a * uAlpha);
    #include <colorspace_fragment>
  }
`
