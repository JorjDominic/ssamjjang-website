attribute float aOpacity;
varying vec2 vShadowUv;
varying float vOpacity;

void main() {
  vShadowUv = uv;
  vOpacity = aOpacity;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}
