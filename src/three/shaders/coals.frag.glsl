uniform float uTime;
uniform float uIgnition;
varying vec2 vUv;

void main() {
  vec2 cells = vUv * 17.0;
  cells += vec2(sin(cells.y*3.1),cos(cells.x*2.7))*.24;
  vec2 cell = floor(cells);
  float seed = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
  float glow = (1.0 - smoothstep(0.20, 0.49, length(fract(cells) - 0.5)));
  float radius = 1.0 - smoothstep(0.12, 0.51, length(vUv - 0.5));
  float flicker = 0.72 + 0.28 * sin(uTime * (2.0 + seed * 5.0) + seed * 31.0);
  vec3 ember = vec3(1.0, 0.16 + seed * 0.26, 0.015);
  gl_FragColor = vec4(vec3(0.035, 0.009, 0.008) + ember * glow * radius * flicker * .48 * mix(0.06, 1.0, uIgnition), 1.0);
  #include <colorspace_fragment>
}
