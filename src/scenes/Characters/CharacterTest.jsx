
import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, useAnimations, Html } from "@react-three/drei";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import "./CharacterTest.css";

function CharacterModel({ file, position, animationName }) {
  const group = useRef();
  const { scene, animations } = useGLTF(file);

  const model = useMemo(() => {
    const clone = SkeletonUtils.clone(scene);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.5 / (size.y || 1);

    clone.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );

    clone.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    return { clone, scale };
  }, [scene]);

  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    const name =
      animationName === "AUTO"
        ? Object.keys(actions)[0]
        : animationName;

    const action = actions[name];

    if (action) {
      action.reset();
      action.fadeIn(0.3);
      action.play();
    }

    return () => action?.fadeOut(0.2);
  }, [actions, animationName]);

  return (
    <group ref={group} position={position}>
      <primitive object={model.clone} scale={model.scale} />
    </group>
  );
}

function Loading() {
  return <Html center>Loading characters...</Html>;
}

export default function CharacterTest() {
  return (
    <main className="character-test">
      <header className="character-heading">
        <h1>THE CHASE BEGINS</h1>
        <p>One little girl. One wild forest. One dangerous chase.</p>
      </header>

      <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 3.5, 9], fov: 42 }}>
        <color attach="background" args={["#111c1b"]} />
        <fog attach="fog" args={["#111c1b", 13, 25]} />
        <ambientLight intensity={1.1} />
        <hemisphereLight skyColor="#dce9e4" groundColor="#344331" intensity={1} />
        <directionalLight position={[-4, 8, 5]} intensity={2} castShadow />

        <Suspense fallback={<Loading />}>
          <CharacterModel
            file="/models/EMA_WORKING.glb"
            position={[-2, 0, 0]}
            animationName="AUTO"
          />

          <CharacterModel
            file="/models/tiger.glb"
            position={[2, 0, 0]}
            animationName="Run"
          />

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
            <planeGeometry args={[30, 30]} />
            <meshStandardMaterial color="#344b38" roughness={1} />
          </mesh>

          <OrbitControls enableDamping target={[0, 1.2, 0]} minDistance={4} maxDistance={16} />
        </Suspense>
      </Canvas>
    </main>
  );
}
