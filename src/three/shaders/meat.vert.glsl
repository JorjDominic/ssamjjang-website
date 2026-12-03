attribute float aStagger;
uniform float uStory;
uniform float uHover;
varying float vHover;
varying vec3 vNormalView;
varying vec3 vViewDir;
varying float vSlice;
varying vec2 vUv;
varying vec3 vLocal;
varying float vLight;
varying float vDrop;

void main() {
  vSlice = aStagger;
  vUv = uv;
  vHover = 1.0 - step(0.01, abs(aStagger - uHover));
  vLocal = position;
  vLight = 0.60 + 0.40 * max(0.0, dot(normal, normalize(vec3(-0.3, 0.9, 0.4))));
  vDrop = clamp(uStory / 0.30 * 1.72 - aStagger * 0.72, 0.0, 1.0);
  vec3 slice = position;
  slice.x *= 0.91 + 0.09 * cos(position.z * 5.5);
  slice.x += sin(position.z * 15.0 + aStagger * 8.0) * 0.009;
  slice.y += sin(position.z * 10.0 + aStagger * 6.0) * 0.006;
  vec4 local = instanceMatrix * vec4(slice, 1.0);
  local.y += 3.0 * pow(1.0 - vDrop, 2.0);
  vec4 viewPos = modelViewMatrix * local;
  vNormalView = normalize(normalMatrix * mat3(instanceMatrix) * normal);
  vViewDir = normalize(-viewPos.xyz);
  gl_Position = projectionMatrix * viewPos;
}
