
import React, { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF, Html } from "@react-three/drei";
import "./TreeTest.css";

const BASE =
  "/KayKit_Forest_Nature_Pack_1.0_FREE/KayKit_Forest_Nature_Pack_1.0_FREE/Assets/gltf/";

function ForestModel({ file, position, rotation = 0, scale = 1 }) {
  const { scene } = useGLTF(BASE + file);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  return (
    <primitive
      object={model}
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
    />
  );
}

function ForestEnvironment() {
  const trees = [
    ["Tree_1_A_Color1.gltf", [-13, 0, -12], 0, 1.1],
    ["Tree_1_B_Color1.gltf", [13, 0, -13], 1, 1.1],
    ["Tree_1_C_Color1.gltf", [-15, 0, -3], 2, 1.1],
    ["Tree_2_A_Color1.gltf", [15, 0, -3], 0, 1.1],
    ["Tree_2_B_Color1.gltf", [-14, 0, 8], 1, 1.1],
    ["Tree_2_C_Color1.gltf", [14, 0, 9], 2, 1.1],
    ["Tree_2_D_Color1.gltf", [-11, 0, 17], 1, 1.1],
    ["Tree_2_E_Color1.gltf", [11, 0, 17], 0, 1.1],
    ["Tree_3_A_Color1.gltf", [-20, 0, -13], 2, 1.1],
    ["Tree_3_A_Color1.gltf", [20, 0, -12], 1, 1.1],
    ["Tree_1_A_Color1.gltf", [-20, 0, 11], 0, 1.1],
    ["Tree_1_C_Color1.gltf", [20, 0, 12], 2, 1.1],
  ];

  const bushes = [
    ["Bush_1_A_Color1.gltf", [-7, 0, -9], 0, 0.85],
    ["Bush_1_B_Color1.gltf", [7, 0, -10], 1, 0.85],
    ["Bush_1_C_Color1.gltf", [-9, 0, 3], 2, 0.85],
    ["Bush_1_D_Color1.gltf", [9, 0, 4], 0, 0.85],
    ["Bush_1_E_Color1.gltf", [-7, 0, 12], 1, 0.85],
    ["Bush_1_A_Color1.gltf", [7, 0, 13], 2, 0.85],
    ["Bush_1_C_Color1.gltf", [-16, 0, -7], 0, 0.9],
    ["Bush_1_D_Color1.gltf", [16, 0, -7], 1, 0.9],
  ];

  const grass = [
    ["Grass_1_A_Color1.gltf", [-5, 0, -5], 0, 0.9],
    ["Grass_1_B_Color1.gltf", [5, 0, -6], 1, 0.9],
    ["Grass_1_C_Color1.gltf", [-8, 0, 7], 2, 0.9],
    ["Grass_1_A_Color1.gltf", [8, 0, 8], 0, 0.9],
    ["Grass_1_B_Color1.gltf", [-5, 0, 15], 1, 0.9],
    ["Grass_1_C_Color1.gltf", [5, 0, 15], 2, 0.9],
  ];

  const rocks = [
    ["Rock_1_A_Color1.gltf", [-9, 0, -13], 0, 0.9],
    ["Rock_1_B_Color1.gltf", [9, 0, -14], 1, 0.9],
    ["Rock_1_C_Color1.gltf", [-11, 0, 5], 2, 0.9],
    ["Rock_1_D_Color1.gltf", [11, 0, 6], 0, 0.9],
    ["Rock_1_E_Color1.gltf", [-9, 0, 16], 1, 0.9],
    ["Rock_1_A_Color1.gltf", [9, 0, 17], 2, 0.9],
  ];

  return (
    <>
      <mesh position={[0, -0.12, 0]} receiveShadow>
        <boxGeometry args={[48, 0.2, 48]} />
        <meshStandardMaterial color="#536d43" roughness={1} />
      </mesh>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.001, 0]}
        receiveShadow
      >
        <planeGeometry args={[5, 48]} />
        <meshStandardMaterial color="#9a815d" roughness={1} />
      </mesh>

      {trees.map(([file, position, rotation, scale], i) => (
        <ForestModel key={"t" + i} file={file} position={position} rotation={rotation} scale={scale} />
      ))}

      {bushes.map(([file, position, rotation, scale], i) => (
        <ForestModel key={"b" + i} file={file} position={position} rotation={rotation} scale={scale} />
      ))}

      {grass.map(([file, position, rotation, scale], i) => (
        <ForestModel key={"g" + i} file={file} position={position} rotation={rotation} scale={scale} />
      ))}

      {rocks.map(([file, position, rotation, scale], i) => (
        <ForestModel key={"r" + i} file={file} position={position} rotation={rotation} scale={scale} />
      ))}
    </>
  );
}

function Loading() {
  return (
    <Html center>
      <div className="tree-loading">Entering the forest...</div>
    </Html>
  );
}

export default function TreeTest() {
  return (
    <main className="tree-test">
      <div className="tree-heading">
        <h1>THE ENCHANTED FOREST</h1>
        <p>A new adventure begins...</p>
      </div>

      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [25, 18, 30], fov: 48 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#b9cdbd"]} />
        <fog attach="fog" args={["#b9cdbd", 30, 65]} />

        <ambientLight intensity={0.8} />
        <hemisphereLight
          skyColor="#e4eee9"
          groundColor="#46563a"
          intensity={1}
        />

        <directionalLight
          position={[-10, 20, 10]}
          intensity={2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <Suspense fallback={<Loading />}>
          <ForestEnvironment />
          <OrbitControls
            enableDamping
            dampingFactor={0.06}
            minDistance={12}
            maxDistance={55}
            maxPolarAngle={Math.PI / 2.05}
            target={[0, 2, 0]}
          />
        </Suspense>
      </Canvas>
    </main>
  );
}
