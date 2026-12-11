attribute float aSeed;
uniform float uTime;
uniform float uCook;
uniform float uSize;
varying float vOpacity;

void main() {
  float life = fract(aSeed + uTime * (0.11 + aSeed * 0.04));
  float angle = aSeed * 152.0;
  vec3 p = position;
  p.x = cos(angle) * (0.72 + life * 0.52) + life * life * 0.46 + sin(life*8.0+aSeed*30.0)*life*.18;
  p.z = sin(angle) * (0.62 + life * 0.42);
  p.y = 0.16 + life * 2.65;
  vec4 view = modelViewMatrix * vec4(p, 1.0);
  vOpacity = sin(life * 3.14159) * uCook * 0.075;
  gl_PointSize = uSize * (190.0 + life * 290.0) / max(1.0, -view.z);
  gl_Position = projectionMatrix * view;
}
