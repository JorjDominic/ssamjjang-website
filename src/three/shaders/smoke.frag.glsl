varying float vOpacity;

void main() {
  vec2 p = gl_PointCoord-0.5;
  p.x *= 1.1;
  float wisps = .7 + .3*sin(p.x*19.0+sin(p.y*17.0));
  float falloff = 1.0 - smoothstep(0.0, 0.5, length(p));
  gl_FragColor = vec4(vec3(0.54, 0.49, 0.48), falloff * falloff * vOpacity * wisps);
  #include <colorspace_fragment>
}
