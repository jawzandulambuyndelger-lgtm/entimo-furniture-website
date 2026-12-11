'use client';

import { ContactShadows, Environment, SoftShadows } from '@react-three/drei';
import { Color } from 'three';
import { EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode, type EffectComposer as Composer } from 'postprocessing';
import type { RefObject } from 'react';

export function StudioStage({
  mobile,
  composer,
}: {
  mobile: boolean;
  composer: RefObject<Composer | null>;
}) {
  return (
    <>
      <color attach="background" args={[new Color().setRGB(4, 3.8, 3.5)]} />
      <SoftShadows size={25} samples={8} focus={0.1} />
      <hemisphereLight args={['#fff9ed', '#b5b1a6', 0.32]} />
      <directionalLight
        position={[-3.5, 6, 4]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[mobile ? 1024 : 2048, mobile ? 1024 : 2048]}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={0.5}
        shadow-camera-far={18}
        shadow-normalBias={0.004}
        shadow-bias={-0.0002}
      />
      <Environment
        files="/environments/studio.hdr"
        environmentIntensity={1.1}
        environmentRotation={[0, Math.PI / 3, 0]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.006, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial transparent opacity={0.16} />
      </mesh>
      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.24}
        scale={9}
        blur={2.3}
        far={3.5}
        resolution={mobile ? 256 : 512}
        frames={Infinity}
        color="#665848"
      />
      <EffectComposer ref={composer} multisampling={mobile ? 0 : 2} enableNormalPass={false}>
        <N8AO
          aoRadius={0.065}
          intensity={0.55}
          distanceFalloff={0.8}
          halfRes
          depthAwareUpsampling
          quality={mobile ? 'low' : 'medium'}
          color="#493f32"
        />
        <ToneMapping mode={ToneMappingMode.AGX} />
      </EffectComposer>
    </>
  );
}
