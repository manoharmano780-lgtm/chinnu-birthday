
import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations, Html } from "@react-three/drei";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import "./ChaseScene.css";

const BASE =
  "/KayKit_Forest_Nature_Pack_1.0_FREE/KayKit_Forest_Nature_Pack_1.0_FREE/Assets/gltf/";

const SPEED = 7;
const LANES = [-2.6, 0, 2.6];
const PLAYER_Z = -1;
const KEY_CHECK_Z = PLAYER_Z - 3.2;
const RECYCLE_DISTANCE = 396;

const KEY_LANES = [
  1, 0, 2, 1, 2, 0, 1, 2, 0,
  1, 0, 2, 1, 0, 2, 1, 2, 0
];

const TREE_DATA = [
  ["Tree_1_A_Color1.gltf", [-5, 0, -8], 1.5],
  ["Tree_1_B_Color1.gltf", [5, 0, -9], 1.5],
  ["Tree_1_C_Color1.gltf", [-6, 0, 1], 1.4],
  ["Tree_2_A_Color1.gltf", [6, 0, 2], 1.5],
  ["Tree_2_B_Color1.gltf", [-5, 0, 12], 1.4],
  ["Tree_2_C_Color1.gltf", [5, 0, 13], 1.5],
  ["Tree_2_D_Color1.gltf", [-7, 0, 24], 1.5],
  ["Tree_2_E_Color1.gltf", [7, 0, 25], 1.5]
];

const OBSTACLE_DATA = Array.from({ length: 18 }, (_, i) => {
  const kinds = [
    "fallen", "vines", "thorns",
    "crystal", "roots", "mushrooms"
  ];

  const kind = kinds[i % kinds.length];

  return {
    id: i + 1,
    z: -34 - i * 22,
    x: LANES[(i * 2 + 1) % 3],
    kind,
    action:
      kind === "fallen" || kind === "roots"
        ? "jump"
        : kind === "vines"
          ? "slide"
          : "dodge"
  };
});

const KEY_DATA = KEY_LANES.map((lane, i) => ({
  id: i + 1,
  lane,
  x: LANES[lane],
  z: -18 - i * 22
}));

function AnimatedCharacter({
  file,
  position,
  animationName,
  rotation = 0,
  player = false,
  followLane = false,
  lane = 1,
  jumping = false,
  sliding = false,
  enteringDoor = false
}) {
  const group = useRef();
  const jumpTime = useRef(0);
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
        object.castShadow = false;
        object.receiveShadow = false;
      }
    });

    return { clone, scale };
  }, [scene]);

  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    const action =
      actions[animationName] || Object.values(actions)[0];

    if (action) {
      action.reset();
      action.fadeIn(0.25);
      action.play();
    }

    return () => action?.fadeOut(0.2);
  }, [actions, animationName]);

  useFrame((_, delta) => {
    if (!group.current) return;

    if (player) {
      if (enteringDoor) {
        group.current.position.z = THREE.MathUtils.damp(
          group.current.position.z,
          -5.2,
          2.6,
          delta
        );

        group.current.position.y = THREE.MathUtils.damp(
          group.current.position.y,
          0,
          8,
          delta
        );

        const entranceScale = Math.max(
          0.12,
          group.current.scale.x - delta * 0.28
        );

        group.current.scale.setScalar(entranceScale);
        return;
      }

      group.current.position.x = THREE.MathUtils.damp(
        group.current.position.x,
        LANES[lane],
        12,
        delta
      );

      if (jumping) {
        jumpTime.current += delta;
        group.current.position.y =
          Math.sin(
            Math.min(jumpTime.current / 0.85, 1) * Math.PI
          ) * 1.8;
      } else {
        jumpTime.current = 0;
        group.current.position.y = THREE.MathUtils.damp(
          group.current.position.y, 0, 12, delta
        );
      }

      const scaleY = sliding ? 0.52 : 1;
      const scaleXZ = sliding ? 1.12 : 1;

      group.current.scale.y = THREE.MathUtils.damp(
        group.current.scale.y, scaleY, 12, delta
      );
      group.current.scale.x = THREE.MathUtils.damp(
        group.current.scale.x, scaleXZ, 12, delta
      );
      group.current.scale.z = THREE.MathUtils.damp(
        group.current.scale.z, scaleXZ, 12, delta
      );
    }

    if (followLane) {
      group.current.position.x = THREE.MathUtils.damp(
        group.current.position.x,
        LANES[lane],
        3.5,
        delta
      );
    }
  });

  return (
    <group ref={group} position={position} rotation={[0, rotation, 0]}>
      <primitive object={model.clone} scale={model.scale} />
    </group>
  );
}

const ForestTree = React.memo(function ForestTree({
  file,
  position,
  scale = 1
}) {
  const { scene } = useGLTF(BASE + file);

  const model = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = false;
        object.receiveShadow = false;
      }
    });

    return clone;
  }, [scene]);

  return (
    <primitive object={model} position={position} scale={scale} />
  );
});

const ForestRow = React.memo(function ForestRow({ offset, active }) {
  const row = useRef();

  useFrame((_, delta) => {
    if (!row.current || !active) return;
    row.current.position.z += SPEED * delta;

    if (row.current.position.z > 40) {
      row.current.position.z -= 80;
    }
  });

  return (
    <group ref={row} position={[0, 0, offset]}>
      {TREE_DATA.map(([file, position, scale], index) => (
        <ForestTree
          key={index}
          file={file}
          position={position}
          scale={scale}
        />
      ))}
    </group>
  );
});

const MovingGround = React.memo(function MovingGround({
  offset,
  active
}) {
  const ground = useRef();

  useFrame((_, delta) => {
    if (!ground.current || !active) return;
    ground.current.position.z += SPEED * delta;

    if (ground.current.position.z > 75) {
      ground.current.position.z -= 150;
    }
  });

  return (
    <group ref={ground} position={[0, 0, offset]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 10]}>
        <planeGeometry args={[9.4, 80]} />
        <meshStandardMaterial color="#493d2c" roughness={1} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.13, 10]}>
        <planeGeometry args={[30, 80]} />
        <meshStandardMaterial color="#17251b" roughness={1} />
      </mesh>

      {[-1.3, 1.3].map((x) => (
        <group key={x} position={[x, -0.055, 0]}>
          {Array.from({ length: 10 }, (_, i) => (
            <mesh
              key={i}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0, -25 + i * 8]}
            >
              <planeGeometry args={[0.055, 2.4]} />
              <meshStandardMaterial
                color="#b49a70"
                transparent
                opacity={0.55}
              />
            </mesh>
          ))}
        </group>
      ))}

      {[-4.55, 4.55].map((x) => (
        <mesh
          key={x}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[x, -0.045, 10]}
        >
          <planeGeometry args={[0.12, 80]} />
          <meshStandardMaterial color="#806b45" roughness={1} />
        </mesh>
      ))}
    </group>
  );
});

const Forest = React.memo(function Forest({ active }) {
  return (
    <>
      <ForestRow offset={0} active={active} />
      <ForestRow offset={-40} active={active} />
      <MovingGround offset={0} active={active} />
      <MovingGround offset={-80} active={active} />
    </>
  );
});

function ObstacleDesign({ kind }) {
  if (kind === "fallen") {
    return (
      <group>
        <mesh position={[0, 0.65, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.52, 3.3, 10]} />
          <meshStandardMaterial color="#50351f" roughness={1} />
        </mesh>
        {[-1.1, 0.8].map((x) => (
          <mesh key={x} position={[x, 0.9, 0]} rotation={[0, 0, -0.7]}>
            <cylinderGeometry args={[0.09, 0.17, 1.3, 6]} />
            <meshStandardMaterial color="#382719" />
          </mesh>
        ))}
      </group>
    );
  }

  if (kind === "vines") {
    return (
      <group>
        {[-1.1, -0.55, 0, 0.55, 1.1].map((x, i) => (
          <group key={i} position={[x, 2.5, 0]}>
            <mesh position={[0, -0.9, 0]}>
              <cylinderGeometry args={[0.045, 0.07, 1.8, 6]} />
              <meshStandardMaterial color="#244b2a" />
            </mesh>
            <mesh position={[0.12, -1.3, 0]}>
              <sphereGeometry args={[0.2, 7, 5]} />
              <meshStandardMaterial color="#426d32" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.55, 0]}>
          <cylinderGeometry args={[0.13, 0.18, 3.4, 7]} />
          <meshStandardMaterial color="#31502c" />
        </mesh>
      </group>
    );
  }

  if (kind === "thorns") {
    return (
      <group>
        {[-0.9, -0.45, 0, 0.45, 0.9].map((x, i) => (
          <mesh key={i} position={[x, 0.42, 0]}>
            <coneGeometry args={[0.35, 0.9, 6]} />
            <meshStandardMaterial color="#42552b" />
          </mesh>
        ))}
      </group>
    );
  }

  if (kind === "crystal") {
    return (
      <group>
        {[-0.8, -0.25, 0.35, 0.85].map((x, i) => (
          <mesh key={i} position={[x, 0.8 + (i % 2) * 0.5, 0]}>
            <octahedronGeometry args={[0.65, 0]} />
            <meshStandardMaterial
              color={i % 2 ? "#64a9a1" : "#9b83d6"}
              emissive="#38225e"
              emissiveIntensity={0.5}
            />
          </mesh>
        ))}
      </group>
    );
  }

  if (kind === "roots") {
    return (
      <group>
        {[-0.8, -0.25, 0.35, 0.85].map((x, i) => (
          <mesh
            key={i}
            position={[x, 0.25, 0]}
            rotation={[0, 0, (i % 2 ? 1 : -1) * 0.65]}
          >
            <cylinderGeometry args={[0.12, 0.24, 1.5, 7]} />
            <meshStandardMaterial color="#493622" />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group>
      {[-0.85, 0, 0.85].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.09, 0.12, 0.55, 7]} />
            <meshStandardMaterial color="#e1d5bd" />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <sphereGeometry args={[0.35, 8, 6]} />
            <meshStandardMaterial
              color={i % 2 ? "#c17bc9" : "#d5a2dc"}
              emissive="#57265e"
              emissiveIntensity={0.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function MovingObstacle({
  obstacle,
  lane,
  jumping,
  sliding,
  active,
  onHit
}) {
  const group = useRef();
  const checked = useRef(false);

  useFrame((_, delta) => {
    if (!group.current || !active) return;
    group.current.position.z += SPEED * delta;

    if (
      !checked.current &&
      group.current.position.z >= PLAYER_Z - 0.55
    ) {
      checked.current = true;

      const sameLane =
        Math.abs(LANES[lane] - obstacle.x) < 0.2;

      let safe = !sameLane;

      if (sameLane && obstacle.action === "jump") safe = jumping;
      if (sameLane && obstacle.action === "slide") safe = sliding;

      if (!safe) onHit();
    }

    if (group.current.position.z > 12) {
      group.current.position.z -= RECYCLE_DISTANCE;
      group.current.visible = true;
      checked.current = false;
    }
  });

  return (
    <group ref={group} position={[obstacle.x, 0, obstacle.z]}>
      <ObstacleDesign kind={obstacle.kind} />
    </group>
  );
}

function GoldenKey({ item, active, currentLane, onCollect }) {
  const group = useRef();
  const checked = useRef(false);

  useFrame((state, delta) => {
    if (!group.current || !active || checked.current) return;

    group.current.position.z += SPEED * delta;
    group.current.rotation.y += delta * 1.4;
    group.current.position.y =
      0.78 +
      Math.sin(state.clock.elapsedTime * 2.5 + item.id) * 0.09;

    if (group.current.position.z >= KEY_CHECK_Z) {
      if (currentLane === item.lane) {
        checked.current = true;
        group.current.visible = false;
        onCollect(item.id);
      } else {
        group.current.position.z -= RECYCLE_DISTANCE;
      }
    }
  });

  return (
    <group ref={group} position={[item.x, 0.78, item.z]}>
      <mesh position={[0, 0.32, 0]}>
        <torusGeometry args={[0.34, 0.095, 10, 24]} />
        <meshStandardMaterial
          color="#ffcf45"
          metalness={0.8}
          roughness={0.2}
          emissive="#9a650d"
          emissiveIntensity={0.35}
        />
      </mesh>
      <mesh position={[0, -0.18, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.72, 10]} />
        <meshStandardMaterial color="#f4bd35" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0.13, -0.43, 0]}>
        <boxGeometry args={[0.24, 0.13, 0.16]} />
        <meshStandardMaterial color="#e9ad27" metalness={0.8} />
      </mesh>
      <mesh position={[0.13, -0.27, 0]}>
        <boxGeometry args={[0.13, 0.13, 0.16]} />
        <meshStandardMaterial color="#e9ad27" metalness={0.8} />
      </mesh>
    </group>
  );
}

function FinalDoor({ active, onEnter, onWin }) {
  const group = useRef();
  const doorLeaf = useRef();
  const portalMaterial = useRef();
  const phase = useRef("approaching");
  const elapsed = useRef(0);
  const completed = useRef(false);

  useFrame((_, delta) => {
    if (!group.current || !active || completed.current) return;

    if (phase.current === "approaching") {
      group.current.position.z += SPEED * delta;

      if (group.current.position.z >= -3.2) {
        group.current.position.z = -3.2;
        phase.current = "opening";
        elapsed.current = 0;
        onEnter();
      }
    } else if (phase.current === "opening") {
      elapsed.current += delta;

      if (doorLeaf.current) {
        doorLeaf.current.rotation.y = THREE.MathUtils.damp(
          doorLeaf.current.rotation.y,
          -1.55,
          3.5,
          delta
        );
      }

      if (portalMaterial.current) {
        portalMaterial.current.emissiveIntensity =
          THREE.MathUtils.damp(
            portalMaterial.current.emissiveIntensity,
            2.5,
            2,
            delta
          );
      }

      if (elapsed.current >= 2.2) {
        completed.current = true;
        onWin();
      }
    }
  });

  return (
    <group ref={group} position={[0, 0, -42]}>
      <pointLight
        position={[0, 2.1, 1]}
        color="#c69aff"
        intensity={3}
        distance={9}
      />

      {/* Magical light behind the doorway */}
      <mesh position={[0, 2.1, -0.12]}>
        <planeGeometry args={[2.35, 3.65]} />
        <meshBasicMaterial
          ref={portalMaterial}
          color="#b88aff"
          emissive="#a76aff"
          emissiveIntensity={0.35}
          transparent
          opacity={0.95}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Door frame */}
      <mesh position={[0, 2.2, 0]}>
        <boxGeometry args={[3.5, 4.5, 0.45]} />
        <meshStandardMaterial
          color="#61401f"
          roughness={0.7}
        />
      </mesh>

      {/* Golden frame details */}
      <mesh position={[0, 2.2, 0.25]}>
        <boxGeometry args={[2.75, 4.05, 0.12]} />
        <meshStandardMaterial
          color="#d6a64f"
          metalness={0.75}
          roughness={0.25}
          emissive="#7d4b17"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Opening door leaf */}
      <group ref={doorLeaf} position={[-1.25, 0, 0.36]}>
        <mesh position={[1.25, 2.15, 0]}>
          <boxGeometry args={[2.45, 3.8, 0.16]} />
          <meshStandardMaterial
            color="#38251b"
            roughness={0.55}
            metalness={0.2}
          />
        </mesh>

        <mesh position={[1.25, 2.15, 0.1]}>
          <boxGeometry args={[2.15, 3.5, 0.055]} />
          <meshStandardMaterial
            color="#8b5a2b"
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>

        <mesh position={[2.05, 2.1, 0.18]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial
            color="#ffd77a"
            metalness={0.8}
            emissive="#b77921"
            emissiveIntensity={0.5}
          />
        </mesh>
      </group>

      {/* Decorative glowing stars */}
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, 4.65, 0.2]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color="#ffe4a1"
            emissive="#e7ad55"
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function MovingCamera({ lane, active }) {
  useFrame((state, delta) => {
    const laneX = LANES[lane];
    const bob = active
      ? Math.sin(state.clock.elapsedTime * 7) * 0.035
      : 0;

    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x, laneX * 0.18, 2.8, delta
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y, 4 + bob, 3.5, delta
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z, 11, 3, delta
    );

    state.camera.lookAt(laneX * 0.12, 1.1 + bob * 0.3, 0);
  });

  return null;
}

function Loading() {
  return <Html center>Entering the forest...</Html>;
}

function DistanceCounter({ active }) {
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = setInterval(() => {
      setDistance((value) => value + 7);
    }, 1000);

    return () => clearInterval(timer);
  }, [active]);

  return <strong>{distance} m</strong>;
}

function GameWorld({
  active,
  lane,
  jumping,
  sliding,
  keyCount,
  enteringDoor,
  onCollect,
  onHit,
  onEnterDoor,
  onWin
}) {
  return (
    <>
      <color attach="background" args={["#17231d"]} />
      <fog attach="fog" args={["#17231d", 17, 48]} />

      <ambientLight intensity={0.9} />
      <hemisphereLight
        skyColor="#c6d5cb"
        groundColor="#263323"
        intensity={0.9}
      />
      <directionalLight position={[-5, 10, 5]} intensity={1.2} />

      <Suspense fallback={<Loading />}>
        <Forest active={active} />

        <AnimatedCharacter
          file="/models/EMA_WORKING.glb"
          position={[0, 0, PLAYER_Z]}
          animationName="AUTO"
          rotation={Math.PI}
          player
          lane={lane}
          jumping={jumping}
          sliding={sliding}
          enteringDoor={enteringDoor}
        />

        <AnimatedCharacter
          file="/models/tiger.glb"
          position={[0, 0, 5]}
          animationName="Run"
          rotation={Math.PI}
          followLane
          lane={lane}
        />

        {OBSTACLE_DATA.map((obstacle) => (
          <MovingObstacle
            key={obstacle.id}
            obstacle={obstacle}
            lane={lane}
            jumping={jumping}
            sliding={sliding}
            active={active && !enteringDoor}
            onHit={onHit}
          />
        ))}

        {KEY_DATA.map((item) => (
          <GoldenKey
            key={item.id}
            item={item}
            active={active && !enteringDoor}
            currentLane={lane}
            onCollect={onCollect}
          />
        ))}

        {keyCount === 18 && (
          <FinalDoor
            active={active}
            onEnter={onEnterDoor}
            onWin={onWin}
          />
        )}
      </Suspense>

      <MovingCamera lane={lane} active={active} />
    </>
  );
}

export default function ChaseScene() {
  const [started, setStarted] = useState(false);
  const [runId, setRunId] = useState(0);
  const [lane, setLane] = useState(1);
  const [jumping, setJumping] = useState(false);
  const [sliding, setSliding] = useState(false);
  const [keys, setKeys] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [enteringDoor, setEnteringDoor] = useState(false);

  const laneRef = useRef(1);
  const jumpingRef = useRef(false);
  const slidingRef = useRef(false);
  const jumpTimer = useRef(null);
  const slideTimer = useRef(null);

  const active = started && !gameOver && !won;
  const keyCount = keys.length;

  const moveLane = useCallback((direction) => {
    if (!active || enteringDoor) return;

    const next = Math.max(
      0,
      Math.min(2, laneRef.current + direction)
    );

    laneRef.current = next;
    setLane(next);
  }, [active, enteringDoor]);

  const jump = useCallback(() => {
    if (
      !active ||
      enteringDoor ||
      jumpingRef.current ||
      slidingRef.current
    ) return;

    jumpingRef.current = true;
    setJumping(true);
    clearTimeout(jumpTimer.current);

    jumpTimer.current = setTimeout(() => {
      jumpingRef.current = false;
      setJumping(false);
    }, 850);
  }, [active, enteringDoor]);

  const slide = useCallback(() => {
    if (
      !active ||
      enteringDoor ||
      slidingRef.current ||
      jumpingRef.current
    ) return;

    slidingRef.current = true;
    setSliding(true);
    clearTimeout(slideTimer.current);

    slideTimer.current = setTimeout(() => {
      slidingRef.current = false;
      setSliding(false);
    }, 900);
  }, [active, enteringDoor]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "]
          .includes(event.key)
      ) {
        event.preventDefault();
      }

      if (event.repeat || !active || enteringDoor) return;

      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        moveLane(-1);
      }
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        moveLane(1);
      }
      if (event.key === "ArrowUp" || event.key === " ") {
        jump();
      }
      if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
        slide();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [active, enteringDoor, moveLane, jump, slide]);

  useEffect(() => {
    return () => {
      clearTimeout(jumpTimer.current);
      clearTimeout(slideTimer.current);
    };
  }, []);

  const collectKey = useCallback((id) => {
    setKeys((current) => {
      if (current.includes(id)) return current;
      return [...current, id];
    });
  }, []);

  const enterDoor = useCallback(() => {
    clearTimeout(jumpTimer.current);
    clearTimeout(slideTimer.current);

    jumpingRef.current = false;
    slidingRef.current = false;

    setJumping(false);
    setSliding(false);
    setEnteringDoor(true);
  }, []);

  const finishAdventure = useCallback(() => {
    setWon(true);
    window.dispatchEvent(new Event("birthday-door-open"));
  }, []);

  const restart = () => {
    clearTimeout(jumpTimer.current);
    clearTimeout(slideTimer.current);

    laneRef.current = 1;
    jumpingRef.current = false;
    slidingRef.current = false;

    setLane(1);
    setJumping(false);
    setSliding(false);
    setKeys([]);
    setGameOver(false);
    setWon(false);
    setEnteringDoor(false);
    setStarted(true);
    setRunId((id) => id + 1);
  };

  return (
    <main className="chase-scene">
      {!started && (
        <div className="start-screen">
          <div className="start-content">
            <p className="start-eyebrow">THE FOREST ADVENTURE</p>
            <h1>THE CHASE BEGINS</h1>

            <p className="start-description">
              Run through the mysterious forest, escape from the tiger,
              collect all 18 magical keys to save her and unlock the door.
            </p>

            <div className="instruction-list">
              <p><strong>← / →</strong> &nbsp; Move left and right</p>
              <p><strong>↑ / SPACE</strong> &nbsp; Jump over obstacles</p>
              <p><strong>↓ / S</strong> &nbsp; Slide underneath obstacles</p>
            </div>

            <button
              className="start-button"
              onClick={() => setStarted(true)}
            >
              START ADVENTURE <span>➜</span>
            </button>
          </div>
        </div>
      )}

      {started && (
        <div className="game-topbar">
          <div className="top-stat">
            <span>DISTANCE</span>
            <DistanceCounter key={runId} active={active} />
          </div>

          <div className="top-progress">
            <div className="key-count">🔑 {keyCount} / 18 KEYS</div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${(keyCount / 18) * 100}%` }}
              />
            </div>
          </div>

          <div className="top-stat destination">
            <span>DESTINATION</span>
            <strong>
              {enteringDoor
                ? "ENTERING THE DOOR..."
                : keyCount === 18
                  ? "DOOR UNLOCKED"
                  : "FINAL DOOR"}
            </strong>
          </div>
        </div>
      )}

      {started && (
        <Canvas
          key={runId}
          shadows={false}
          dpr={1}
          gl={{
            antialias: false,
            powerPreference: "high-performance",
            alpha: false
          }}
          camera={{ position: [0, 4, 11], fov: 48 }}
        >
          <GameWorld
            active={active}
            lane={lane}
            jumping={jumping}
            sliding={sliding}
            keyCount={keyCount}
            enteringDoor={enteringDoor}
            onCollect={collectKey}
            onHit={() => {
              if (!enteringDoor) setGameOver(true);
            }}
            onEnterDoor={enterDoor}
            onWin={finishAdventure}
          />
        </Canvas>
      )}

      {started && !gameOver && !won && !enteringDoor && (
        <div className="mobile-controls">
          <button onClick={() => moveLane(-1)}>◀</button>
          <button onClick={jump}>⬆ JUMP</button>
          <button onClick={slide}>⬇ SLIDE</button>
          <button onClick={() => moveLane(1)}>▶</button>
        </div>
      )}

      {gameOver && (
        <div className="game-message">
          <div className="game-message-card">
            <span>🌲</span>
            <h2>YOU LOST!</h2>
            <p>
              The forest caught you! Don't give up.
              Try again and reach the door!
            </p>
            <button onClick={restart}>TRY AGAIN</button>
          </div>
        </div>
      )}
    </main>
  );
}
