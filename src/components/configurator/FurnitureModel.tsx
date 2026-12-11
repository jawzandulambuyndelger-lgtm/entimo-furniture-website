'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import {
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  Object3D,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from 'three';
import { materials } from '@/data/materials';
import { componentKeys } from '@/data/product-configurations';
import type { ComponentId, ProductConfiguration } from '@/types';

function textureSources(mobile: boolean) {
  return [
    ...new Set(
      materials.flatMap((material) => {
        const pbr = material.pbr;
        if (!pbr) return material.texture ? [material.texture] : [];
        return [
          mobile ? pbr.mobileColor || pbr.color : pbr.color,
          mobile ? pbr.mobileNormal || pbr.normal : pbr.normal,
          mobile ? pbr.mobileArm || pbr.arm : pbr.arm,
        ].filter((path): path is string => Boolean(path));
      }),
    ),
  ];
}
const desktopSources = textureSources(false);
const mobileSources = textureSources(true);

export function FurnitureModel({
  configuration,
  selected,
  mobile,
  interiorOpen,
  reduced,
}: {
  configuration: ProductConfiguration;
  selected: Record<ComponentId, string>;
  mobile: boolean;
  interiorOpen: boolean;
  reduced: boolean;
}) {
  const { scene } = useGLTF(configuration.modelPath, '/draco/');
  const paths = mobile ? mobileSources : desktopSources;
  const loaded = useTexture(paths);
  const { gl, invalidate } = useThree();
  const textureMap = useMemo(
    () =>
      Object.fromEntries(
        loaded.map((original, index) => {
          const texture = original.clone();
          texture.wrapS = texture.wrapT = RepeatWrapping;
          texture.colorSpace =
            paths[index].includes('/color') ||
            paths[index].endsWith('/oak.webp') ||
            paths[index].endsWith('/walnut.webp')
              ? SRGBColorSpace
              : NoColorSpace;
          texture.flipY = false;
          texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
          if (paths[index].includes('/micro/')) texture.repeat.set(10, 10);
          texture.needsUpdate = true;
          return [paths[index], texture];
        }),
      ),
    [loaded, paths, gl],
  );
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const copy = (original: MeshStandardMaterial) => {
        if (!(original instanceof MeshStandardMaterial) || original instanceof MeshPhysicalMaterial)
          return original.clone();
        const material = new MeshPhysicalMaterial();
        MeshStandardMaterial.prototype.copy.call(material, original);
        return material;
      };
      object.material = Array.isArray(object.material)
        ? object.material.map(copy)
        : copy(object.material);
      object.castShadow = object.receiveShadow = true;
    });
    return clone;
  }, [scene]);
  const articulations = useMemo(() => {
    const entries: {
      object: Object3D;
      y: number;
      z: number;
      kind: string;
      angle: number;
      distance: number;
    }[] = [];
    model.traverse((object) => {
      if (object.userData.articulation)
        entries.push({
          object,
          y: object.rotation.y,
          z: object.position.z,
          kind: object.userData.articulation,
          angle: object.userData.openAngle || 0,
          distance: object.userData.openDistance || 0.25,
        });
    });
    return entries;
  }, [model]);
  const moving = useRef(true);
  useEffect(() => {
    moving.current = true;
    invalidate();
  }, [interiorOpen, articulations, invalidate]);
  useFrame((_, delta) => {
    if (!moving.current) return;
    let remaining = 0;
    for (const entry of articulations) {
      if (entry.kind === 'hinge') {
        const target = entry.y + (interiorOpen ? entry.angle : 0);
        entry.object.rotation.set(
          entry.object.rotation.x,
          reduced
            ? target
            : MathUtils.damp(entry.object.rotation.y, target, 8, Math.min(delta, 0.1)),
          entry.object.rotation.z,
        );
        remaining += Math.abs(target - entry.object.rotation.y);
      } else {
        const target = entry.z + (interiorOpen ? entry.distance : 0);
        entry.object.position.setZ(
          reduced
            ? target
            : MathUtils.damp(entry.object.position.z, target, 8, Math.min(delta, 0.1)),
        );
        remaining += Math.abs(target - entry.object.position.z);
      }
    }
    moving.current = remaining > 0.001;
    if (moving.current) invalidate();
  });
  useEffect(() => {
    const lookup = (path?: string): Texture | null => (path ? textureMap[path] || null : null);
    model.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      const key = componentKeys.find((component) =>
        configuration.meshMapping[component]?.some(
          (name) => object.name === name || object.name.startsWith(`${name}_`),
        ),
      );
      const sample = key ? materials.find((material) => material.id === selected[key]) : null;
      if (!sample) return;
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        if (!(material instanceof MeshPhysicalMaterial)) continue;
        const pbr = sample.pbr;
        material.map =
          lookup(mobile ? pbr?.mobileColor || pbr?.color : pbr?.color) || lookup(sample.texture);
        material.normalMap = lookup(mobile ? pbr?.mobileNormal || pbr?.normal : pbr?.normal);
        const arm = lookup(mobile ? pbr?.mobileArm || pbr?.arm : pbr?.arm);
        material.roughnessMap = arm;
        material.aoMap = arm;
        material.aoMapIntensity = 0.55;
        material.metalnessMap = null;
        material.normalScale.setScalar(pbr?.normalStrength || 0.06);
        material.color.set(material.map ? '#ffffff' : sample.color);
        material.roughness = sample.roughness;
        material.metalness = sample.metalness;
        material.clearcoat = pbr?.clearcoat || 0;
        material.clearcoatRoughness = pbr?.clearcoatRoughness ?? 0.35;
        material.ior = 1.5;
        material.envMapIntensity = 1;
        material.anisotropy = sample.kind === 'hardware' ? 0.35 : 0;
        if (sample.kind === 'hardware') {
          // Small curved fittings need smooth reflections; tiled board micro-normals
          // create specular aliasing when a handle is only a few pixels wide.
          material.normalMap = null;
          material.roughnessMap = null;
          material.clearcoat = 0;
          material.anisotropy = 0;
          material.roughness = Math.max(0.42, sample.roughness);
          object.castShadow = false;
        }
        material.needsUpdate = true;
      }
    });
    invalidate();
  }, [configuration, model, selected, textureMap, mobile, invalidate]);
  useEffect(
    () => () => {
      model.traverse((object) => {
        if (object instanceof Mesh)
          (Array.isArray(object.material) ? object.material : [object.material]).forEach(
            (material) => material.dispose(),
          );
      });
    },
    [model],
  );
  useEffect(
    () => () => {
      Object.values(textureMap).forEach((texture) => texture.dispose());
    },
    [textureMap],
  );
  return <primitive object={model} dispose={null} />;
}
