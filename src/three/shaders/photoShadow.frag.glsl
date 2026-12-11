uniform vec3 uColor;
varying vec2 vShadowUv;
varying float vOpacity;

void main() {
  vec2 p = (vShadowUv - 0.5) * 2.0;
  float softEdge = pow(max(0.0, 1.0 - dot(p, p)), 2.4);
  gl_FragColor = vec4(uColor, softEdge * vOpacity);
  #include <colorspace_fragment>
}
