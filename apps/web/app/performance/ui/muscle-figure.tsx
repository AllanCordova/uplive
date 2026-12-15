import { useAnimations, useGLTF } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo } from "react";
import { Mesh, MeshStandardMaterial } from "three";
import type { MuscleRegion, StimulusLevel, StrengthProgress } from "../domain/strength-progress";

const FILL: Record<StimulusLevel, string> = {
  neutral: "#d5dbe3",
  low: "#93c5fd",
  mid: "#3b82f6",
  high: "#007aff",
};

const SKIN = "#efe8e1";
const REGIONS = new Set<MuscleRegion>(["chest", "back", "shoulders", "arms", "legs", "core"]);

function paint(name: string, muscles: StrengthProgress["muscles"]) {
  const region = name.toLowerCase() as MuscleRegion;
  const level = REGIONS.has(region) ? muscles[region] : null;
  return new MeshStandardMaterial({
    color: level ? FILL[level] : SKIN,
    roughness: 0.42,
    metalness: 0.04,
    emissive: level === "high" ? "#007aff" : "#000000",
    emissiveIntensity: level === "high" ? 0.28 : 0,
  });
}

function AimCamera() {
  const camera = useThree((state) => state.camera);
  useLayoutEffect(() => {
    camera.lookAt(0, 0.72, 0);
  }, [camera]);
  return null;
}

function Figure({ muscles }: { muscles: StrengthProgress["muscles"] }) {
  const gltf = useGLTF("/muscle-figure.glb");
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const { actions } = useAnimations(gltf.animations, scene);

  useEffect(() => {
    const action = actions.FigureAction ?? Object.values(actions)[0];
    action?.reset().fadeIn(0.3).play();
    return () => {
      action?.fadeOut(0.2);
    };
  }, [actions]);

  useEffect(() => {
    scene.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const source = Array.isArray(node.material) ? node.material : [node.material];
      const next = source.map((material) => paint(material.name, muscles));
      node.material = next.length === 1 ? next[0] : next;
    });
  }, [muscles, scene]);

  return <primitive object={scene} />;
}

type MuscleFigureProps = {
  muscles: StrengthProgress["muscles"];
};

export function MuscleFigure({ muscles }: MuscleFigureProps) {
  return (
    <div className="h-full min-h-[32rem] w-full overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_30%,#ffffff,#e8eef6)]">
      <Canvas camera={{ position: [1.05, 0.95, 3.35], fov: 28 }} dpr={[1, 1.75]}>
        <AimCamera />
        <ambientLight intensity={0.75} />
        <directionalLight position={[2.4, 3.4, 2.2]} intensity={1.5} />
        <directionalLight position={[-1.8, 1.6, -1.2]} intensity={0.4} />
        <Suspense fallback={null}>
          <group position={[0, -0.28, 0]}>
            <Figure muscles={muscles} />
          </group>
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload("/muscle-figure.glb");
