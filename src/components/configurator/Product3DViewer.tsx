'use client';

import {
  Component,
  Suspense,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useProgress } from '@react-three/drei';
import { NoToneMapping, PCFShadowMap, Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useLocale, useTranslations } from 'next-intl';
import { useReducedMotion } from 'framer-motion';
import { Camera, Layers3, Minus, Plus, RotateCcw, RotateCw, Square } from 'lucide-react';
import type { EffectComposer } from 'postprocessing';
import { FurnitureModel } from './FurnitureModel';
import { StudioStage } from './StudioStage';
import { framedDistance } from '@/lib/three/framing';
import type { ComponentId, Locale, ProductConfiguration } from '@/types';

export interface ViewerHandle {
  capture: () => string | undefined;
}
interface SceneHandle {
  reset: () => void;
  zoom: (factor: number) => void;
  capture: () => string;
}
interface ViewerProps {
  configuration: ProductConfiguration;
  selected: Record<ComponentId, string>;
  onScreenshotError: () => void;
  onScreenshotSaved?: (data: string) => void;
}

const mobileQuery = '(max-width: 760px), (pointer: coarse)';
const subscribeViewport = (callback: () => void) => {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
};
const mobileSnapshot = () => window.matchMedia(mobileQuery).matches;

function LoadingStatus({ ready }: { ready: boolean }) {
  const { active } = useProgress();
  const t = useTranslations();
  if (!active && ready) return null;
  return (
    <div className="viewer-loading" role="status">
      <span className="loader-line" />
      <p>{t('loadingModel')}</p>
    </div>
  );
}

function SceneReady({ id, onReady }: { id: string; onReady: (id: string) => void }) {
  const frames = useRef(0);
  useFrame(({ invalidate }) => {
    if (frames.current >= 2) return;
    frames.current++;
    if (frames.current === 2) onReady(id);
    else invalidate();
  }, 2);
  return null;
}

const SceneControls = forwardRef<
  SceneHandle,
  {
    configuration: ProductConfiguration;
    rotating: boolean;
    composer: React.RefObject<EffectComposer | null>;
    reduced: boolean;
  }
>(function SceneControls({ configuration, rotating, composer, reduced }, ref) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, gl, scene, invalidate, size } = useThree();
  const transition = useRef<{ position: Vector3; target: Vector3 } | null>(null);
  const fit = useMemo(() => {
    const target = new Vector3(...configuration.camera.target);
    const direction = new Vector3(...configuration.camera.position).sub(target).normalize();
    const distance = framedDistance(
      configuration.bounds || [2.4, 1.3, 0.9],
      size.width / size.height,
    );
    return { target, position: target.clone().addScaledVector(direction, distance) };
  }, [configuration, size.width, size.height]);
  useEffect(() => {
    camera.position.copy(fit.position);
    camera.lookAt(fit.target);
    controls.current?.target.copy(fit.target);
    controls.current?.update();
    transition.current = null;
    invalidate();
  }, [camera, fit, invalidate]);
  useImperativeHandle(
    ref,
    () => ({
      reset() {
        transition.current = { position: fit.position.clone(), target: fit.target.clone() };
        if (reduced) {
          camera.position.copy(fit.position);
          controls.current?.target.copy(fit.target);
          transition.current = null;
        }
        invalidate();
      },
      zoom(factor) {
        if (!controls.current) return;
        const target = controls.current.target.clone();
        const offset = camera.position
          .clone()
          .sub(target)
          .multiplyScalar(factor)
          .clampLength(configuration.camera.minDistance, configuration.camera.maxDistance);
        transition.current = { position: target.clone().add(offset), target };
        invalidate();
      },
      capture() {
        if (composer.current) composer.current.render(0);
        else gl.render(scene, camera);
        return gl.domElement.toDataURL('image/png');
      },
    }),
    [camera, configuration, gl, scene, invalidate, fit, composer, reduced],
  );
  useFrame((_, delta) => {
    if (!transition.current || !controls.current) return;
    const speed = Math.min(1, delta * 9);
    camera.position.lerp(transition.current.position, speed);
    controls.current.target.lerp(transition.current.target, speed);
    controls.current.update();
    invalidate();
    if (camera.position.distanceTo(transition.current.position) < 0.003) transition.current = null;
  });
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={configuration.camera.target}
      enablePan={false}
      enableDamping
      dampingFactor={0.09}
      minDistance={configuration.camera.minDistance}
      maxDistance={configuration.camera.maxDistance}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2 - 0.025}
      autoRotate={rotating}
      autoRotateSpeed={0.65}
      onStart={() => {
        transition.current = null;
      }}
    />
  );
});

class ViewerBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const Product3DViewer = forwardRef<ViewerHandle, ViewerProps>(function Product3DViewer(
  { configuration, selected, onScreenshotError, onScreenshotSaved },
  ref,
) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const reduced = useReducedMotion();
  const [rotating, setRotating] = useState(false);
  const [interiorOpen, setInteriorOpen] = useState(false);
  const [readyModel, setReadyModel] = useState<string | null>(null);
  const onSceneReady = useCallback((id: string) => setReadyModel(id), []);
  const ready = readyModel === configuration.id;
  const mobile = useSyncExternalStore(subscribeViewport, mobileSnapshot, () => true);
  const composer = useRef<EffectComposer>(null);
  const [attempt, setAttempt] = useState(0);
  const scene = useRef<SceneHandle>(null);
  useImperativeHandle(
    ref,
    () => ({
      capture: () => {
        if (!ready) return undefined;
        try {
          return scene.current?.capture();
        } catch {
          return undefined;
        }
      },
    }),
    [ready],
  );
  function saveScreenshot() {
    try {
      const data = scene.current?.capture();
      if (!data) throw new Error('not ready');
      const link = document.createElement('a');
      link.download = `ENTIMO-${configuration.id}${configuration.isDemo ? '-demo' : ''}.png`;
      link.href = data;
      link.click();
      onScreenshotSaved?.(data);
    } catch {
      onScreenshotError();
    }
  }
  const fallback = (
    <div className="viewer-error">
      <p>{t('viewerError')}</p>
      <p>{t('viewerErrorBody')}</p>
      <button
        className="button button-outline"
        onClick={() => {
          setReadyModel(null);
          setAttempt((value) => value + 1);
        }}
      >
        {t('retry')}
      </button>
    </div>
  );
  return (
    <>
      <div
        className="viewer-canvas"
        data-model-id={configuration.id}
        data-model-ready={ready ? 'true' : 'false'}
        role="img"
        aria-label={`${configuration.displayName[locale]} · ${t(configuration.isDemo ? 'demonstration' : 'view3d')}`}
      >
        <ViewerBoundary key={`${configuration.id}-${attempt}`} fallback={fallback}>
          <Canvas
            key={configuration.id}
            shadows={{ type: PCFShadowMap }}
            frameloop="demand"
            dpr={[1, 1.5]}
            camera={{ position: configuration.camera.position, fov: 35, near: 0.03, far: 100 }}
            gl={{
              antialias: false,
              toneMapping: NoToneMapping,
              preserveDrawingBuffer: false,
            }}
            fallback={<div className="viewer-error">{t('modelUnavailable')}</div>}
          >
            <Suspense fallback={null}>
              <FurnitureModel
                configuration={configuration}
                selected={selected}
                mobile={mobile}
                interiorOpen={interiorOpen}
                reduced={Boolean(reduced)}
              />
              <StudioStage mobile={mobile} composer={composer} />
              <SceneReady id={configuration.id} onReady={onSceneReady} />
            </Suspense>
            <SceneControls
              ref={scene}
              configuration={configuration}
              rotating={rotating && !reduced}
              composer={composer}
              reduced={Boolean(reduced)}
            />
          </Canvas>
        </ViewerBoundary>
      </div>
      <LoadingStatus ready={ready} />
      <div className="viewer-controls">
        <button
          aria-pressed={interiorOpen}
          disabled={!ready}
          aria-label={t(interiorOpen ? 'closeFronts' : 'openFronts')}
          onClick={() => setInteriorOpen((value) => !value)}
        >
          <Layers3 size={16} strokeWidth={1.4} />
        </button>
        <button disabled={!ready} aria-label={t('zoomIn')} onClick={() => scene.current?.zoom(0.8)}>
          <Plus size={16} strokeWidth={1.4} />
        </button>
        <button
          disabled={!ready}
          aria-label={t('zoomOut')}
          onClick={() => scene.current?.zoom(1.25)}
        >
          <Minus size={16} strokeWidth={1.4} />
        </button>
        <button
          disabled={!ready}
          aria-label={t('resetCamera')}
          onClick={() => scene.current?.reset()}
        >
          <RotateCcw size={15} strokeWidth={1.4} />
        </button>
        {!reduced && (
          <button
            aria-pressed={rotating}
            disabled={!ready}
            aria-label={t(rotating ? 'stopRotate' : 'autoRotate')}
            onClick={() => setRotating((value) => !value)}
          >
            {rotating ? <Square size={13} /> : <RotateCw size={15} strokeWidth={1.4} />}
          </button>
        )}
        <button disabled={!ready} aria-label={t('screenshot')} onClick={saveScreenshot}>
          <Camera size={15} strokeWidth={1.4} />
        </button>
      </div>
      <p className="viewer-hint">{t('viewerHint')}</p>
    </>
  );
});

export default Product3DViewer;
