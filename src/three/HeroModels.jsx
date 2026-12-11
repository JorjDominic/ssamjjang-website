import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BoxGeometry, Color, Object3D, Raycaster, Shape, Vector2, Vector3 } from 'three';
import { businesses } from '../data/site.js';
import { galleryStation } from './stations.js';
import HeroPedestal from './HeroPedestal.jsx';
import Grill from './objects/Grill.jsx';
import ImportedGrill from './objects/ImportedGrill.jsx';
import MeatStrips from './objects/MeatStrips.jsx';
import Sparks from './objects/Sparks.jsx';
import Smoke from './objects/Smoke.jsx';
import { damp } from '../utils/damp.js';
import { heroCloseDistance, heroFraming, overviewAngle, overviewFov, storyModelSide } from './heroStory.js';

const bowlProfile = [
  [0, 0], [.18, 0], [.28, .09], [.36, .27], [.35, .3],
  [.32, .3], [.25, .13], [.16, .06], [0, .06],
].map(([radius, height]) => new Vector2(radius, height));
const plateProfile = [
  [0, 0], [.43, 0], [.55, .035], [.61, .085], [.61, .105],
  [.59, .117], [.55, .108], [.49, .069], [.42, .043], [0, .043],
].map(([radius, height]) => new Vector2(radius, height));

const roof = new Shape();
roof.moveTo(-.86, 0);
roof.quadraticCurveTo(-.42, .03, 0, .52);
roof.quadraticCurveTo(.42, .03, .86, 0);
roof.lineTo(.87, -.09);
roof.quadraticCurveTo(.42, -.08, 0, .39);
roof.quadraticCurveTo(-.42, -.08, -.87, -.09);
roof.closePath();
const roofSettings = { depth: .19, bevelEnabled: true, bevelSize: .022, bevelThickness: .02, bevelSegments: 2, curveSegments: 8 };

const cutlets = Array.from({ length: 4 }, (_, i) => [
  [-.88 + i * .22, .19, .02 + i * .058], [.215, .15, .77 - i * .035], i % 2 ? '#ae6237' : '#d1884b',
]);
const cutletCenters = cutlets.map(([position, scale]) => [
  [position[0], position[1], position[2] + scale[2] * .49], [.15, .085, .028], '#efd0aa',
]);
const riceGrains = Array.from({ length: 40 }, (_, i) => {
  const radius = Math.sqrt((i + .5) / 40);
  const angle = i * 2.39996;
  return [[-.24 + .323 * radius * Math.cos(angle), .21 + .16 * Math.sqrt(1 - radius * radius),
    -.5 + .233 * radius * Math.sin(angle)], [.047, .022, .023], i % 3 ? '#eee4cb' : '#f8f0dc'];
});
const stewToppings = [
  [[-.105, .248, -.04], [.12, .055, .10], '#dcc5a0'],
  [[.085, .248, .09], [.12, .05, .11], '#e6ceaa'],
  [[.11, .252, -.11], [.14, .036, .048], '#71805b'],
  [[-.12, .251, .09], [.13, .038, .045], '#91a16b'],
  [[-.03, .253, -.12], [.09, .03, .053], '#b34c34'],
];
const selectedPackagePosition = [0, .12, 1.05];
const snacks = ['#a7473a', '#c18d4a', '#778256', '#526f73', '#ae7540', '#9e7174', '#9d503d', '#c4a568']
  .map((color, i) => [[-.87 + (i % 4) * .57, i < 4 ? -.57 : .1, .23], [.39, .42 + (i % 3) * .055, .32], color]);
const packaging = snacks.flatMap(([position, scale, color]) => {
  const [x, y, z] = position;
  const front = z + scale[2] / 2;
  return [
    [[x, y + .025, front], [.28, .19, .018], '#ded0af'],
    [[x, y + .026, front + .012], [.105, .11, .012], color],
    [[x, y - .105, front], [.26, .028, .016], '#baa989'],
  ];
});

function ColoredParts({ geometry, boxes, yaw = 0, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const transform = new Object3D();
    const tint = new Color();
    boxes.forEach(([position, scale, color], index) => {
      transform.position.set(...position);
      transform.scale.set(...scale);
      transform.rotation.y = yaw;
      transform.updateMatrix();
      ref.current.setMatrixAt(index, transform.matrix);
      ref.current.setColorAt(index, tint.set(color));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [boxes, yaw]);
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, boxes.length]}>
      {children}
      <meshStandardMaterial roughness={.76} />
    </instancedMesh>
  );
}

function MealIngredient({ id, offset, active, action, onAction, reduced, children }) {
  const group = useRef(null);
  useFrame((_, delta) => {
    const open = action.current.opened;
    const lift = open && action.current.ingredient === id ? .1 : 0;
    const position = group.current.position;
    const step = Math.min(delta, .05);
    const x = open ? offset[0] : 0;
    const y = open ? offset[1] + lift : 0;
    const z = open ? offset[2] : 0;
    position.set(reduced ? x : damp(position.x, x, 7, step),
      reduced ? y : damp(position.y, y, 7, step), reduced ? z : damp(position.z, z, 7, step));
  });
  return <group ref={group} onPointerOver={active ? event => {
    event.stopPropagation();
    onAction('ingredient', id);
  } : undefined} onClick={active ? event => {
    if (!action.current.opened) return;
    event.stopPropagation();
    onAction('ingredient', id);
  } : undefined}>{children}</group>;
}

export function MealTray({ geometry, steam, active, action, onAction, reduced }) {
  const ingredient = { active, action, onAction, reduced };
  return (
    <group onClick={active ? event => { event.stopPropagation(); onAction('meal'); } : undefined}>
      <mesh position={[0, -.14, 0]} scale={[2.43, 1.7, 1.68]}>
        <latheGeometry args={[plateProfile, 48]} />
        <meshStandardMaterial color="#85563c" roughness={.68} />
      </mesh>
      <mesh position={[-.36, -.008, .07]} scale={[1.43, 1, 1.36]}>
        <latheGeometry args={[plateProfile, 40]} />
        <meshStandardMaterial color="#dfd5bd" roughness={.38} />
      </mesh>
      <MealIngredient id="cutlets" offset={[-.17, .28, .15]} {...ingredient}>
      <ColoredParts geometry={geometry} boxes={cutlets} />
      <ColoredParts geometry={geometry} boxes={cutletCenters} />
      </MealIngredient>
      <MealIngredient id="rice" offset={[-.18, .35, -.12]} {...ingredient}>
      <mesh position={[-.24, .21, -.5]} scale={[.35, .165, .26]}>
        <sphereGeometry args={[1, 18, 11]} />
        <meshStandardMaterial color="#e6dbc2" roughness={.96} />
      </mesh>
      <ColoredParts boxes={riceGrains} yaw={.54}><icosahedronGeometry args={[1, 0]} /></ColoredParts>
      </MealIngredient>
      <MealIngredient id="egg" offset={[.27, .22, .17]} {...ingredient}>
      <mesh position={[.65, .016, .45]} scale={[.58, .52, .51]}>
        <latheGeometry args={[plateProfile, 28]} />
        <meshStandardMaterial color="#c4baa3" roughness={.48} />
      </mesh>
      <ColoredParts boxes={eggSlices}><cylinderGeometry args={[1, 1, 1, 16]} /></ColoredParts>
      </MealIngredient>
      <MealIngredient id="stew" offset={[.23, .33, -.12]} {...ingredient}>
      <group position={[.81, .05, -.27]}>
        <mesh>
          <latheGeometry args={[bowlProfile, 28]} />
          <meshStandardMaterial color="#625e53" roughness={.42} />
        </mesh>
        <mesh position={[0, .23, 0]}>
          <cylinderGeometry args={[.316, .3, .025, 28]} />
          <meshStandardMaterial color="#98432b" roughness={.43} />
        </mesh>
        <ColoredParts geometry={geometry} boxes={stewToppings} yaw={.32} />
        {steam && <group position={[0, .27, 0]} scale={[.24, .28, .24]}><Smoke controls={steam} steam /></group>}
      </group>
      </MealIngredient>
    </group>
  );
}

const eggSlices = [0, 1, 2].flatMap(i => {
  const x = .44 + i * .21;
  const z = .49 - i * .046;
  return [
    [[x, .108, z], [.105, .14, .115], '#d6a44b'],
    [[x, .181, z], [.077, .014, .083], '#f0cd72'],
    [[x, .189, z], [.023, .012, .027], '#738258'],
  ];
});

const shelves = [
  ...Array.from({ length: 8 }, (_, i) => [[-.99 + i * .28, 0, -.13], [.277, 1.62, .13], i % 2 ? '#72523c' : '#79563d']),
  ...[-1.25, 1.25].map(x => [[x, 0, .18], [.16, 1.69, .68], '#886145']),
  ...[-.83, -.18, .49].map(y => [[0, y, .2], [2.64, .13, .78], '#a47754']),
  ...[-.56, .58].map(z => [[0, .81, z], [2.8, .17, .18], '#634734']),
  ...[-1.12, 1.12].map(x => [[x, -.94, .23], [.27, .17, .64], '#604632']),
  [[0, .71, .68], [.62, .17, .07], '#c9b38c'],
];

function ShelfPackage({ index, geometry, active, action, onAction, reduced }) {
  const group = useRef(null);
  const hovered = useRef(false);
  const invalidate = useThree(state => state.invalidate);
  const [position, size, color] = snacks[index];
  useFrame((_, delta) => {
    const selected = action.current.product === index;
    const step = Math.min(delta, .05);
    const target = selected ? selectedPackagePosition : position;
    const mesh = group.current;
    if (reduced) mesh.position.fromArray(target);
    else {
      for (let axis = 0; axis < 3; axis++) {
        mesh.position.setComponent(axis, damp(mesh.position.getComponent(axis), target[axis], 9, step));
      }
    }
    const angle = selected ? action.current.rotation : 0;
    mesh.rotation.y = reduced ? angle : damp(mesh.rotation.y, angle, 10, step);
    const scale = selected ? 1.36 : active && hovered.current ? 1.12 : 1;
    mesh.scale.setScalar(reduced ? scale : damp(mesh.scale.x, scale, 12, step));
  });
  return <group ref={group} position={position}
    onPointerOver={active ? event => { event.stopPropagation(); hovered.current = true; invalidate(); } : undefined}
    onPointerOut={() => { hovered.current = false; invalidate(); }}
    onClick={active ? event => { event.stopPropagation(); onAction('product', index); } : undefined}>
    <mesh geometry={geometry} scale={size}><meshStandardMaterial color={color} roughness={.76} /></mesh>
    {packaging.slice(index * 3, index * 3 + 3).map(([label, dimensions, tint], layer) => (
      <mesh key={layer} position={label.map((value, axis) => value - position[axis])} scale={dimensions} geometry={geometry}>
        <meshStandardMaterial color={tint} roughness={.76} />
      </mesh>
    ))}
  </group>;
}

export function SnackShelf({ geometry, active, action, onAction, reduced }) {
  const roofTiles = useRef(null);
  useLayoutEffect(() => {
    const transform = new Object3D();
    const tint = new Color();
    transform.rotation.y = Math.PI / 2;
    for (let i = 0; i < 13; i++) {
      transform.position.set(-1.52 + .235 * i, .86, 0);
      transform.updateMatrix();
      roofTiles.current.setMatrixAt(i, transform.matrix);
      roofTiles.current.setColorAt(i, tint.set(i % 2 ? '#3f4c4a' : '#485651'));
    }
    roofTiles.current.instanceMatrix.needsUpdate = true;
    roofTiles.current.instanceColor.needsUpdate = true;
  }, []);
  return (
    <group>
      <ColoredParts geometry={geometry} boxes={shelves} />
      {active || action?.current.product != null ? snacks.map((_, index) => <ShelfPackage key={index} {...{ index, geometry, active, action, onAction, reduced }} />) : (
        <group>
          <ColoredParts geometry={geometry} boxes={snacks} />
          <ColoredParts geometry={geometry} boxes={packaging} />
        </group>
      )}
      <instancedMesh ref={roofTiles} args={[undefined, undefined, 13]}>
        <extrudeGeometry args={[roof, roofSettings]} />
        <meshStandardMaterial roughness={.78} />
      </instancedMesh>
      <mesh position={[0, 1.405, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[.065, .065, 3.14, 16]} />
        <meshStandardMaterial color="#3e4948" roughness={.59} />
      </mesh>
    </group>
  );
}

const modelScale = (active, index, lift) => active >= 0 && index !== active ? .92 : 1 + lift * .12;

const hitSizes = [[3.27, 1.42, 1.15], [3, .97, .95], [3.17, 2.57, 1.25]];
const hitHeights = [-.08, -.04, .13];
const pedestalFeet = [-.424, -.14, -1.025];
const pedestalRadii = [1.72, 1.53, 1.46];
const stageRise = [.19, .18, -.24];

export default function HeroModels({
  geometry, story, time, pointer, reduced, interaction, grillParts, modelFocus, modelHover,
  restaurantActive, businessId, onCook, action, onAction,
}) {
  const gl = useThree(state => state.gl);
  const controls = useMemo(() => ({ story: { value: 1 }, cook: { value: .58 }, time }), [time]);
  const steam = useMemo(() => ({ time, cook: { value: 1.25 } }), [time]);
  const hits = useRef([]);
  const actors = useRef([]);
  const pedestals = useRef([]);
  const placements = useRef([]);
  const lastOpacity = useRef([]);
  const grillRotation = useRef({ yaw: 0, pitch: 0 });
  const springs = useRef([0, 1, 2].map(() => ({ lift: 0, velocity: 0, tiltX: 0, tiltY: 0 })));
  const ambient = useRef(null);
  const key = useRef(null);
  const highlight = useRef(null);
  const picking = useMemo(() => ({
    geometry: new BoxGeometry(), ray: new Raycaster(), point: new Vector2(), origin: new Vector3(), elapsed: 0,
  }), []);
  function pick(camera, x, y) {
    picking.point.set(x, y);
    picking.ray.setFromCamera(picking.point, camera);
    hits.current.forEach(hit => hit.updateWorldMatrix(true, false));
    return hits.current.indexOf(picking.ray.intersectObjects(hits.current, false)[0]?.object);
  }

  const camera = useThree(state => state.camera);
  useEffect(() => {
    const controls = interaction.current;
    controls.pickHero = (x, y) => {
      if (Math.max(story.current.value, story.current.target) > .08) return -1;
      const rect = gl.domElement.getBoundingClientRect();
      return pick(camera, 2 * (x - rect.left) / rect.width - 1, 1 - 2 * (y - rect.top) / rect.height);
    };
    return () => { delete controls.pickHero; };
  }, [camera, gl, interaction, picking, story]);

  useEffect(() => {
    const hero = gl.domElement.closest('.business-hero');
    return () => {
      picking.geometry.dispose();
      modelHover.current = -1;
      hero?.removeAttribute('data-model-hover');
    };
  }, [gl, modelHover, picking]);
  useLayoutEffect(() => { lastOpacity.current = []; }, [grillParts, reduced, businessId]);

  useFrame(({ camera, size }, delta) => {
    const step = Math.min(delta, .033);
    picking.elapsed += step;
    const cursor = pointer.current;
    const view = story.current;
    const { close, opacity, tracking } = view.sample;
    const framing = heroFraming(size, view.overviewRatio, view.overviewStageRatio, Boolean(view.carouselSpacing));
    const { scale, spacing, halfHeight, aspect, overviewScale } = framing;
    const halfWidth = halfHeight * aspect;
    const cameraDistance = Math.hypot(camera.position.y, camera.position.z);
    const fovRatio = Math.tan(camera.fov * Math.PI / 360) / Math.tan(galleryStation.fov * Math.PI / 360);
    const worldWidth = 2 * halfWidth * cameraDistance * fovRatio / galleryStation.camPos[2];
    const rowY = halfHeight * view.overviewY / (Math.cos(overviewAngle)
      + view.overviewY * Math.tan(overviewFov * Math.PI / 360) * Math.sin(overviewAngle));
    const staticClose = reduced && close === 1;
    const stagedScale = view.stacked ? overviewScale : overviewScale * .88;
    const renderScale = staticClose
      ? scale * galleryStation.camPos[2] / heroCloseDistance(framing, view.stacked)
      : stagedScale + (scale - stagedScale) * close;
    const overview = Math.max(view.value, view.target) <= .08;
    const canPick = overview && cursor.inside;
    if (reduced || !canPick || picking.elapsed >= .033) {
      picking.elapsed = 0;
      let hovered = -1;
      if (canPick) {
        hovered = pick(camera, cursor.x, -cursor.y);
      }
      if (hovered !== modelHover.current) {
        modelHover.current = hovered;
        gl.domElement.closest('.business-hero')?.setAttribute('data-model-hover', String(hovered));
      }
    }

    const active = !overview ? -1 : modelFocus.current >= 0 ? modelFocus.current : modelHover.current;
    const rotation = grillRotation.current;
    const yaw = restaurantActive ? interaction.current.yaw : 0;
    const pitch = restaurantActive ? interaction.current.pitch : 0;
    rotation.yaw = reduced ? yaw : damp(rotation.yaw, yaw, 12, step);
    rotation.pitch = reduced ? pitch : damp(rotation.pitch, pitch, 12, step);
    controls.cook.value = restaurantActive
      ? (grillParts ? action.current.slices.filter(slice => slice.started).length * .34 : interaction.current.cook)
      : .58;
    if (restaurantActive && !grillParts) onCook(controls.cook.value);
    actors.current.forEach((actor, index) => {
      const modelOpacity = opacity[index];
      const placement = placements.current[index];
      const column = index - 1;
      const storyX = column * spacing;
      const overviewX = view.carouselSpacing
        ? (column - view.carousel) * halfWidth * view.carouselSpacing
        : column * halfWidth * .61;
      const side = storyModelSide(index);
      const lane = view.stacked ? 0 : .225 * (1 - tracking);
      const screenShift = worldWidth * side * lane * close;
      const worldX = reduced ? overviewX * (1 - close) : overviewX + (storyX - overviewX) * close;
      const x = worldX + screenShift;
      const depthCorrection = screenShift * renderScale / Math.max(.01, cameraDistance ** 2);
      const shearY = -camera.position.y * depthCorrection;
      const shearZ = -camera.position.z * depthCorrection;
      const stageY = (rowY + (view.carouselSpacing ? 0 : stageRise[index] * renderScale)) * (1 - close);
      const slideDirection = column || 1;
      const slide = reduced ? 0 : slideDirection * (1 - modelOpacity) * (1 - close) * spacing * .24;
      placement.matrix.set(
        renderScale, shearY, shearZ, x + slide,
        0, renderScale, 0, stageY,
        0, 0, renderScale, 0,
        0, 0, 0, 1,
      );
      placement.matrixWorldNeedsUpdate = true;
      placement.visible = modelOpacity > .002;
      if (placement.visible && lastOpacity.current[index] !== modelOpacity) {
        actor.traverse(object => {
          if (object.isPoints || object.material?.isShaderMaterial) {
            object.visible = modelOpacity > .65;
          } else if (object.isMesh) {
            const material = object.material;
            const visualOpacity = modelOpacity;
            const fading = visualOpacity < .998;
            if (material.transparent !== fading) {
              material.transparent = fading;
              material.depthWrite = !fading;
              material.needsUpdate = true;
            }
            material.opacity = visualOpacity;
          }
        });
        lastOpacity.current[index] = modelOpacity;
      }
      const spring = springs.current[index];
      const target = index === active && !reduced ? 1 : 0;
      spring.velocity = reduced ? 0 : spring.velocity + ((target - spring.lift) * 120 - spring.velocity * 19) * step;
      spring.lift = reduced ? 0 : spring.lift + spring.velocity * step;
      const follow = index === active && index === modelHover.current && !reduced;
      const phase = time.value * .85 + index * 2.1;
      const withinModel = cursor.x - x / Math.max(.1, halfWidth);
      spring.tiltX = reduced ? 0 : damp(spring.tiltX, follow ? -cursor.y * .1 : 0, 12, step);
      spring.tiltY = reduced ? 0 : damp(spring.tiltY, follow ? withinModel * .36 : 0, 12, step);
      const float = reduced ? 0 : .018 + Math.sin(phase) * .017;
      const lift = float + spring.lift * .18;
      actor.position.set(0, lift, spring.lift * .24);
      const pitch = staticClose ? .44 : 0;
      pedestals.current[index]?.paint(Math.max(0, 1 - close * 2.5) * modelOpacity,
        lift, index === active, reduced, step);
      const grillPitch = index === 0 ? rotation.pitch : 0;
      const grillYaw = index === 0 ? rotation.yaw : 0;
      const emphasis = modelScale(active, index, spring.lift);
      actor.scale.setScalar(reduced ? 1 : damp(actor.scale.x, emphasis, 10, step));
      actor.position.z -= Math.max(0, 1 - actor.scale.x) * 1.2;
      actor.rotation.set(pitch + spring.tiltX + grillPitch,
        (reduced ? 0 : Math.sin(phase) * .042) + spring.tiltY + grillYaw, 0);
    });

    const dimmed = active >= 0;
    const ambientTarget = dimmed ? 1.47 : 1.65;
    const keyTarget = dimmed ? 1.09 : 1.25;
    const highlightTarget = dimmed ? 4.8 * renderScale ** 2 : 0;
    ambient.current.intensity = reduced ? ambientTarget : damp(ambient.current.intensity, ambientTarget, 10, step);
    key.current.intensity = reduced ? keyTarget : damp(key.current.intensity, keyTarget, 10, step);
    highlight.current.intensity = reduced ? highlightTarget : damp(highlight.current.intensity, highlightTarget, 10, step);
    highlight.current.distance = renderScale * 3.5;
    if (dimmed) {
      hits.current[active].getWorldPosition(picking.origin);
      highlight.current.position.copy(picking.origin);
      highlight.current.position.y += renderScale * .65;
      highlight.current.position.z += renderScale * .95;
    }
  });

  const models = [
    <group scale={.83}>
      {grillParts ? <ImportedGrill parts={grillParts} isolatedMaterials action={action} active={restaurantActive}
        reduced={reduced} onCook={onCook} onSlice={index => { if (!interaction.current.dragged) onAction('slice', index); }} /> : (
        <>
          <Grill time={time} reduced={reduced} />
          <MeatStrips key={restaurantActive ? action.current.slices[0].revision : 'overview'} controls={controls} pointer={pointer}
            reduced={reduced} interaction={interaction} active={restaurantActive} overview={!restaurantActive} />

          <Sparks time={time} reduced={reduced} />
        </>
      )}
      {restaurantActive && !reduced && <group position={[0, -.18, 0]} scale={[.56, .31, .56]}>
        <Smoke controls={controls} steam />
      </group>}
    </group>,
    <MealTray geometry={geometry} steam={!reduced && steam} active={businessId === "express"} {...{ action, onAction, reduced }} />,
    <SnackShelf geometry={geometry} active={businessId === "mart"} {...{ action, onAction, reduced }} />,
  ];

  return (
    <>
      <hemisphereLight ref={ambient} args={['#ffffff', '#e4dccf', 1.65]} />
      <directionalLight ref={key} position={[-1, 5, 8]} intensity={1.25} />
      <pointLight ref={highlight} intensity={0} />
      <group position={[galleryStation.x, 0, 0]}>
        {businesses.map(({ id, accent }, index) => (
          <group key={id} ref={object => { placements.current[index] = object; }} matrixAutoUpdate={false}>
            <mesh ref={object => { hits.current[index] = object; }} geometry={picking.geometry}
              visible={false} position={[0, hitHeights[index], 0]} scale={hitSizes[index]} />
            <HeroPedestal ref={object => { pedestals.current[index] = object; }} accent={accent}
              radius={pedestalRadii[index]} foot={index === 0 && !grillParts ? -.357 : pedestalFeet[index]} />
            <group ref={object => { actors.current[index] = object; }}>{models[index]}</group>
          </group>
        ))}
      </group>
    </>
  );
}
