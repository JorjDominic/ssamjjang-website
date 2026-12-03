import { BoxGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, Vector2, Vector3 } from 'three';

// Small authored meshes, generated once and shared by every serving.
export function roundedCut(width = 1, height = 1, depth = 1, radius = .12) {
  const geometry = new BoxGeometry(width, height, depth, 5, 3, 10);
  const pos = geometry.attributes.position;
  const half = [width/2, height/2, depth/2];
  const point = new Vector3(), core = new Vector3();
  for (let i=0; i<pos.count; i++) {
    point.fromBufferAttribute(pos,i);
    core.set(...half.map((h,axis) => Math.max(-h+radius,Math.min(h-radius,point.getComponent(axis)))));
    point.sub(core).normalize().multiplyScalar(radius).add(core);
    point.x *= 1 + .025*Math.sin(point.z*19);
    point.y += .012*height*Math.sin(point.z*13+point.x*9);
    pos.setXYZ(i,point.x,point.y,point.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function cabbage() {
  const geometry = new PlaneGeometry(1.8,1.9,24,24);
  const pos = geometry.attributes.position;
  for (let i=0; i<pos.count; i++) {
    const x=pos.getX(i), z=pos.getY(i);
    const edge=Math.abs(x)/.9;
    const width=Math.sqrt(Math.max(.02,1-(z/1.04)**2));
    pos.setXYZ(i,x*width*(1+.08*Math.sin(z*23)), .08*x*x+.055*Math.sin(z*22+x*9)*edge**2+.015*Math.cos(z*11),z+.025*Math.sin(x*29)*edge);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function ingredientGeometry(index) {
  if (index===0) {
    const g=roundedCut(1,.22,1.4,.09), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i), z=p.getZ(i);
      p.setY(i,p.getY(i)+.2*Math.sin(z*4+x*2)+.08*Math.cos(z*16)*Math.abs(x));
    }
    g.computeVertexNormals(); return g;
  }
  if(index===1) {
    const g=new SphereGeometry(1,14,10), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const y=p.getY(i), taper=.7-.27*y;
      p.setXYZ(i,p.getX(i)*taper+.18*y*y,y,p.getZ(i)*taper);
    }
    g.computeVertexNormals();return g;
  }
  if(index===2) {
    const g=new SphereGeometry(1,14,8), p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i), n=1+.12*Math.sin(x*13+z*9)*Math.cos(y*11);
      p.setXYZ(i,x*n,y*n,z*n);
    }
    g.computeVertexNormals();return g;
  }
  if(index===3) {
    const g=roundedCut(.15,.08,2,.035),p=g.attributes.position;
    for(let i=0;i<p.count;i++) p.setY(i,p.getY(i)+.18*Math.sin(p.getZ(i)*2.2));
    g.computeVertexNormals();return g;
  }
  return roundedCut(1,.65,1,.13);
}
export function ceramicPlate() {
  return new LatheGeometry([[0,.05],[.58,.05],[.66,.075],[.77,.16],[.86,.2],[.88,.22],[.87,.24],[.83,.24],[.72,.18],[.62,.12],[0,.12]].map(p=>new Vector2(...p)),48);
}

export function surfaceDetail(shader) {
  shader.vertexShader='varying vec3 vFoodPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFoodPos=position;');
  shader.fragmentShader='varying vec3 vFoodPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float fleck=sin(vFoodPos.x*94.0+sin(vFoodPos.z*37.0))*sin(vFoodPos.z*83.0+vFoodPos.y*61.0);
    diffuseColor.rgb *= .83 + .17*fleck;
  `);
}
export function leafDetail(shader) {
  shader.vertexShader='varying vec2 vLeafUv;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvLeafUv=uv;');
  shader.fragmentShader='varying vec2 vLeafUv;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=vLeafUv-vec2(.5,0.0);
    float rib=exp(-abs(p.x)*125.0);
    float branch=exp(-abs(sin((p.y-abs(p.x)*.72)*40.0))*35.0);
    float grain=sin(p.x*280.0+sin(p.y*90.0))*sin(p.y*233.0);
    diffuseColor.rgb *= .78+.14*grain+.18*sin(p.y*17.0+p.x*23.0);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.39,.08),rib*.7+branch*.22);
  `);
}
