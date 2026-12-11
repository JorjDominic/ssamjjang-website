uniform sampler2D uPhoto;
uniform vec3 uAccent;
uniform vec3 uBackground;
uniform vec3 uInk;
uniform float uDark;
uniform float uTime;
uniform float uPhase;
varying vec2 vSphereUv;
varying vec3 vViewNormal;
varying vec3 vViewPosition;

void main() {
  vec3 normal = normalize(vViewNormal);
  vec3 view = normalize(-vViewPosition);
  float facing = max(0.0, dot(normal, view));
  float edge = 1.0 - facing;
  float distanceFade = smoothstep(9.0, 16.5, -vViewPosition.z);
  vec2 plane = normal.xy;
  vec2 planar = 0.5 + plane * (0.47 + 0.065 * dot(plane, plane));
  vec2 spherical = vec2(fract(vSphereUv.x + 0.25), vSphereUv.y);
  vec2 photoUv = clamp(mix(planar, spherical, 0.25 * smoothstep(0.3, 0.98, edge)), 0.008, 0.992);
  vec3 photo = texture2D(uPhoto, photoUv, distanceFade * 1.45).rgb;
  float luminance = dot(photo, vec3(0.2126, 0.7152, 0.0722));
  photo = mix(photo, vec3(luminance), distanceFade * 0.23);

  float orbit = uTime * 0.42 + uPhase;
  vec3 key = normalize(vec3(-0.42 + cos(orbit) * 0.24, 0.63 + sin(orbit) * 0.17, 0.8));
  float gloss = pow(max(0.0, dot(normal, normalize(view + key))), 32.0);
  float softLight = 0.55 + max(0.0, dot(normal, key)) * 0.45;
  float innerShadow = smoothstep(0.42, 0.98, edge) * 0.24;
  vec3 rimColor = mix(mix(uAccent, uBackground, 0.54), mix(uAccent, uInk, 0.12), uDark);
  float rim = pow(edge, 3.5) * mix(0.58, 0.76, uDark) * (0.6 + 0.4 * smoothstep(-0.7, 0.8, normal.y));
  vec3 color = photo * (softLight - innerShadow);
  color = mix(color, rimColor, rim);
  color += vec3(1.0, 0.91, 0.78) * gloss * 0.30;
  color = mix(color, uBackground, 0.21 * distanceFade);
  float alpha = mix(0.98, 0.72, distanceFade) * smoothstep(0.0, 0.065, facing);
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}
