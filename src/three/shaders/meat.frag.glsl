uniform float uCook;
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;
varying float vSlice;
varying vec3 vLocal;
varying float vLight;
varying float vDrop;
varying float vHover;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
void main() {
  if (vDrop <= 0.0) discard;
  float grain = hash(floor(vLocal.xz * 700.0));
  float irregular = noise(vLocal.xz*vec2(17.0,23.0)+vSlice*13.0);
  float marbling = sin(vLocal.x*51.0 + sin(vLocal.z*11.0+vSlice*5.0)*1.1 + irregular*1.6);
  float fat = smoothstep(.27,.76,marbling);
  vec3 raw = mix(vec3(.46,.115,.09),vec3(.88,.72,.56),fat);
  vec3 cooked = mix(vec3(.28,.085,.023),vec3(.53,.29,.115),fat);
  float marks = pow(.5+.5*sin(vLocal.z*31.0+vLocal.x*5.0),10.0);
  float edge = smoothstep(.12,.175,abs(vLocal.x));
  cooked *= (1.0 - marks*uCook*.66 - edge*.17) * (.68+irregular*.44);
  vec3 color = mix(raw,cooked,uCook) * (.85+grain*.12) * vLight;
  vec3 n=normalize(vNormalView), v=normalize(vViewDir);
  float gloss=pow(max(0.0,dot(n,normalize(v+normalize(vec3(-.4,.8,.5))))),42.0);
  color += vec3(.15,.11,.06)*gloss*(.3+fat*.7);
  color += vec3(.09,.04,.008)*vHover;
  gl_FragColor=vec4(color,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
