import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, DoubleSide, LatheGeometry, Object3D, PlaneGeometry, Raycaster, Vector2 } from 'three';
import { site } from '../../data/site.js';
import { ingredientGeometry, leafDetail, ceramicPlate } from './foodGeometry.js';
import { damp } from '../../utils/damp.js';

const colors = ['#a83c16', '#e6c88d', '#713014', '#477f26', '#e8d280'];
const bowls = site.banchan.map((_, i) => [4.3 + i * .76, -.48, -.85]);
const pieces = 12;
const leafCenter = [6, -.38, .95];

export default function Banchan({ ssam, onIngredient, progress, pointer, reduced }) {
  const { gl, camera, invalidate } = useThree();
  const bowlMesh = useRef();
  const foodMeshes = useRef([]);
  const dummy = useMemo(() => new Object3D(), []);
  const bowlColors = useMemo(() => [new Color('#424f53'), new Color('#c1b192')], []);
  const raycaster = useMemo(() => new Raycaster(), []);
  const cursor = useMemo(() => new Vector2(), []);
  const hovered = useRef(-1);
  const fold = useRef(0);
  const flight = useRef(Array(5).fill(1));
  const previous = useRef([]);
  const pickTime = useRef(0);
  const resources = useMemo(() => {
    const profile = [[0,0],[.2,0],[.23,.03],[.25,.08],[.32,.14],[.37,.28],[.38,.32],[.36,.34],[.34,.31],[.31,.17],[.23,.1],[0,.1]].map(([x,y]) => new Vector2(x,y));
    const bowl = new LatheGeometry(profile, 32);
    const leaf = new PlaneGeometry(1.8, 1.9, 28, 28);
    const original = leaf.attributes.position.array.slice();
    return { bowl, leaf, original, ingredients: Array.from({ length: 5 }, (_, i) => ingredientGeometry(i)), plate: ceramicPlate() };
  }, []);
  useEffect(() => () => { resources.bowl.dispose(); resources.leaf.dispose(); resources.plate.dispose(); resources.ingredients.forEach(g => g.dispose()); gl.domElement.style.cursor = ''; }, [resources, gl]);
  useEffect(() => {
    ssam.combo.forEach(item => { if (!previous.current.includes(item)) flight.current[site.banchan.indexOf(item)] = 0; });
    previous.current = ssam.combo;
    invalidate();
  }, [ssam, invalidate]);
  useEffect(() => {
    let down = null;
    const pointerDown = event => { down = [event.clientX,event.clientY]; };
    const click = (event) => {
      if (down && Math.hypot(event.clientX-down[0],event.clientY-down[1]) > 8) return;
      if (Math.round(progress.current * 4) !== 1) return;
      const rect = gl.domElement.getBoundingClientRect();
      cursor.set((event.clientX-rect.left)/rect.width*2-1, -(event.clientY-rect.top)/rect.height*2+1);
      raycaster.setFromCamera(cursor, camera);
      const hit = raycaster.intersectObject(bowlMesh.current, false)[0];
      if (hit) onIngredient(site.banchan[hit.instanceId]);
    };
    gl.domElement.addEventListener('pointerdown', pointerDown);
    gl.domElement.addEventListener('click', click);
    return () => { gl.domElement.removeEventListener('pointerdown',pointerDown); gl.domElement.removeEventListener('click', click); };
  }, [gl, camera, cursor, raycaster, onIngredient, progress]);
  useFrame((state, delta) => {
    const dt = Math.min(delta, .05);
    const active = Math.round(progress.current * 4) === 1;
    pickTime.current += dt;
    if (pickTime.current > .05) {
      pickTime.current = 0;
      cursor.set(pointer.current.x, -pointer.current.y);
      raycaster.setFromCamera(cursor, camera);
      const hit = active ? raycaster.intersectObject(bowlMesh.current, false)[0] : null;
      hovered.current = hit?.instanceId ?? -1;
      if (active) gl.domElement.style.cursor = hovered.current >= 0 ? 'pointer' : '';
    }
    let animating = false;
    site.banchan.forEach((item, i) => {
      const selected = ssam.combo.includes(item);
      const hover = hovered.current === i ? .07 : 0;
      dummy.position.set(...bowls[i]); dummy.position.y += hover;
      dummy.rotation.set(reduced ? 0 : pointer.current.y*.012, 0, reduced ? 0 : -pointer.current.x*.012); dummy.scale.setScalar(1); dummy.updateMatrix();
      bowlMesh.current.setMatrixAt(i, dummy.matrix);
      bowlMesh.current.setColorAt(i, bowlColors[Number(selected)]);
      if (flight.current[i] < 1) {
        flight.current[i] = reduced ? 1 : Math.min(1, flight.current[i] + dt * 1.6);
        animating = true;
      }
      const t = flight.current[i];
      for (let j = 0; j < pieces * 2; j++) {
        const flying = j >= pieces;
        const k = j % pieces;
        const angle = k * 2.399;
        const radius = .21 * Math.sqrt((k + .5) / pieces);
        const origin = [bowls[i][0] + Math.cos(angle)*radius, -.21 + (k%3)*.022 + hover, bowls[i][2] + Math.sin(angle)*radius];
        const dest = [leafCenter[0] + Math.cos(angle + i)*radius*1.5, -.27 + i*.022 + k*.002, leafCenter[2] + Math.sin(angle+i)*radius*1.6];
        dummy.position.set(...origin);
        if (flying) dummy.position.set(origin[0]+(dest[0]-origin[0])*t, origin[1]+(dest[1]-origin[1])*t + (reduced ? 0 : Math.sin(t*Math.PI)*1.3), origin[2]+(dest[2]-origin[2])*t);
        dummy.rotation.set(i === 0 ? .15 : i === 1 ? 1.2 : 0, angle + (flying ? (1-t)*5 : 0), i===3 ? .3 : 0);
        const visible = !flying || selected;
        const scale = i === 0 ? [.105,.10,.09] : i === 1 ? [.065,.08,.055] : i===2 ? [.095,.045,.09] : i===3 ? [.12,.14,.13] : [.08,.10,.075];
        dummy.scale.set(...scale.map(v => visible ? v : 0));
        dummy.updateMatrix(); foodMeshes.current[i].setMatrixAt(j, dummy.matrix);
      }
      foodMeshes.current[i].instanceMatrix.needsUpdate = true;
    });
    bowlMesh.current.instanceMatrix.needsUpdate = true;
    if (bowlMesh.current.instanceColor) bowlMesh.current.instanceColor.needsUpdate = true;
    const next = reduced ? Number(ssam.wrapped) : damp(fold.current, Number(ssam.wrapped), 7, dt);
    if (Math.abs(next-fold.current) > .00001 || resources.leaf.userData.initialized !== true) {
      fold.current = next;
      const pos = resources.leaf.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = resources.original[i*3], z = resources.original[i*3+1];
        const width = Math.sqrt(Math.max(.02, 1 - (z/1.05)**2));
        const shapedX = x*width;
        const angle = next * 2.15 * Math.abs(x)/.9;
        const y = .03 + .14*x*x + Math.abs(shapedX)*Math.sin(angle)*(1-.2*next) + .055*Math.sin(z*25+x*11)*Math.abs(x)**2;
        pos.setXYZ(i, shapedX*Math.cos(angle)*(1+.07*Math.sin(z*23)), y, (z + .035*Math.sin(x*28)*Math.abs(x))*(1-.42*next));
      }
      pos.needsUpdate = true; resources.leaf.computeVertexNormals(); resources.leaf.computeBoundingSphere(); resources.leaf.userData.initialized = true;
      animating = true;
    }
    if (animating) invalidate();
  });
  return <group>
    <instancedMesh ref={bowlMesh} args={[resources.bowl, undefined, 5]} frustumCulled={false}>
      <meshStandardMaterial roughness={.3} metalness={.04} />
    </instancedMesh>
    {colors.map((color, i) => <instancedMesh key={color} ref={el => { foodMeshes.current[i] = el; }} args={[resources.ingredients[i], undefined, pieces*2]} frustumCulled={false}>
      <meshStandardMaterial color={color} roughness={i===2 ? .32 : .56} />
    </instancedMesh>)}
    <mesh geometry={resources.leaf} position={leafCenter}>
      <meshStandardMaterial color="#498822" side={DoubleSide} roughness={.58} onBeforeCompile={leafDetail} />
    </mesh>
    <mesh geometry={resources.plate} position={[6,-.55,.95]} scale={[1.45,1,1.45]}>
      <meshStandardMaterial color="#303d3e" roughness={.28} metalness={.15} />
    </mesh>
    
    <pointLight position={[5.5,3,1.6]} color="#ffe0b5" intensity={38} distance={9} decay={2} />
    <pointLight position={[7,2,-2]} color="#b8d9ea" intensity={20} distance={7} decay={2} />
  </group>;
}
