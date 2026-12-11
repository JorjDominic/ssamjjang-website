import { BufferAttribute, BufferGeometry, Color, DoubleSide, FrontSide, Matrix4, MeshStandardMaterial, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const componentArrays = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const componentCounts = { SCALAR: 1, VEC3: 3, VEC4: 4 };
const attributeNames = { POSITION: 'position', NORMAL: 'normal', COLOR_0: 'color' };

// The supplied GLB is a static, texture-free, indexed mesh scene with a single embedded buffer.
export function readGrillModel(buffer) {
  const header = new DataView(buffer);
  const jsonLength = header.getUint32(12, true);
  const binHeader = 20 + jsonLength;
  if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2
    || header.getUint32(16, true) !== 0x4e4f534a || header.getUint32(binHeader + 4, true) !== 0x004e4942) {
    throw new Error('Expected a GLB 2.0 file with embedded geometry');
  }
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLength)));
  if (gltf.buffers.length !== 1 || gltf.buffers[0].uri || gltf.extensionsUsed?.length
    || gltf.images?.length || gltf.animations?.length || gltf.skins?.length) {
    throw new Error('Unsupported features in the grill GLB');
  }

  function attribute(index) {
    const accessor = gltf.accessors[index];
    const view = gltf.bufferViews[accessor.bufferView];
    const ArrayType = componentArrays[accessor.componentType];
    const itemSize = componentCounts[accessor.type];
    if (!ArrayType || !itemSize || view.byteStride || accessor.sparse) {
      throw new Error('Unsupported grill geometry attribute');
    }
    const offset = binHeader + 8 + (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
    const values = new ArrayType(buffer, offset, accessor.count * itemSize);
    return new BufferAttribute(values.slice(), itemSize, accessor.normalized ?? false);
  }

  const groups = new Map();
  function visit(index, parentMatrix) {
    const node = gltf.nodes[index];
    const matrix = new Matrix4();
    if (node.matrix) matrix.fromArray(node.matrix);
    if (node.translation || node.rotation || node.scale) throw new Error('Expected matrix transforms in the grill GLB');
    matrix.premultiply(parentMatrix);
    if (node.mesh !== undefined) {
      for (const primitive of gltf.meshes[node.mesh].primitives) {
        if ((primitive.mode ?? 4) !== 4 || primitive.indices === undefined || primitive.targets) {
          throw new Error('Expected indexed triangles in the grill GLB');
        }
        const geometry = new BufferGeometry();
        geometry.setIndex(attribute(primitive.indices));
        for (const [semantic, accessor] of Object.entries(primitive.attributes)) {
          const name = attributeNames[semantic];
          if (name) geometry.setAttribute(name, attribute(accessor));
        }
        geometry.applyMatrix4(matrix);
        const vertexColors = geometry.hasAttribute('color');
        const slice = /^Pork_belly_0[1-4]$/.test(node.name) ? Number(node.name.at(-1)) - 1 : null;
        const key = `${primitive.material}:${vertexColors}:${slice}`;
        const group = groups.get(key) ?? { index: primitive.material, vertexColors, geometries: [], slice };
        group.geometries.push(geometry);
        groups.set(key, group);
      }
    }
    node.children?.forEach(child => visit(child, matrix));
  }

  const parts = [];
  try {
    const root = new Matrix4();
    gltf.scenes[gltf.scene ?? 0].nodes.forEach(node => visit(node, root));
    for (const { index, vertexColors, geometries, slice } of groups.values()) {
      const definition = gltf.materials?.[index];
      const pbr = definition?.pbrMetallicRoughness;
      const color = new Color().fromArray(pbr?.baseColorFactor ?? [1, 1, 1]);
      const geometry = mergeGeometries(geometries);
      if (!geometry) throw new Error('Could not batch the grill geometry');
      const material = new MeshStandardMaterial({
        color, vertexColors, roughness: pbr?.roughnessFactor ?? 1, metalness: pbr?.metallicFactor ?? 1,
        side: definition?.doubleSided ? DoubleSide : FrontSide,
      });
      geometry.computeBoundingBox();
      const center = slice === null ? null : geometry.boundingBox.getCenter(new Vector3());
      if (center) geometry.translate(-center.x, -center.y, -center.z);
      parts.push({ geometry, material, slice, center });
    }
    return parts;
  } catch (error) {
    disposeGrillModel(parts);
    throw error;
  } finally {
    groups.forEach(({ geometries }) => geometries.forEach(geometry => geometry.dispose()));
  }
}

export function disposeGrillModel(parts) {
  parts.forEach(({ geometry, material }) => {
    geometry.dispose();
    material.dispose();
  });
}
