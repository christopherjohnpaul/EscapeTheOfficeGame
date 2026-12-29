import * as THREE from "three";
import { ROOM_SIZE } from "../data/room-config.js";
import { isAdjacent } from "../game/room-state.js";
import { CELL_SIZE, createRoomWorld, disposeRoomWorld, gridToWorld, updateRoomWorld } from "../game/room-scene.js";

export function createRoomView(canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(39, 1, .1, 100);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch (error) {
    const notice = document.createElement("div");
    notice.className = "room-render-error";
    notice.textContent = "This browser could not start the 3D room. Try enabling WebGL or opening the game in a supported browser.";
    canvas.replaceWith(notice);
    console.error("Could not initialize the 3D office renderer.", error);
    throw error;
  }
  const timer = new THREE.Timer();
  timer.connect(document);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const cameraForward = new THREE.Vector3();
  const desiredCameraPosition = new THREE.Vector3();
  const cameraFocus = new THREE.Vector3();
  const hemisphere = new THREE.HemisphereLight(0xdce9e7, 0x29322f, 1.8);
  const keyLight = new THREE.DirectionalLight(0xffdfb7, 3.2);
  const fillLight = new THREE.DirectionalLight(0x9bc4d5, 1.05);
  let world = null;
  let handlers = null;
  let hoveredObject = null;
  let elapsed = 0;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  camera.fov = 68;
  camera.updateProjectionMatrix();

  keyLight.position.set(-7, 17, 9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -17;
  keyLight.shadow.camera.right = 17;
  keyLight.shadow.camera.top = 16;
  keyLight.shadow.camera.bottom = -16;
  keyLight.shadow.camera.near = .5;
  keyLight.shadow.camera.far = 45;
  keyLight.shadow.bias = -.00012;
  keyLight.shadow.normalBias = .025;
  fillLight.position.set(8, 9, -8);
  scene.add(hemisphere, keyLight, fillLight);

  const resizeObserver = new ResizeObserver(() => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
  });
  resizeObserver.observe(canvas.parentElement);
  const initialBounds = canvas.getBoundingClientRect();
  if (initialBounds.width && initialBounds.height) {
    renderer.setSize(initialBounds.width, initialBounds.height, false);
    camera.aspect = initialBounds.width / initialBounds.height;
    camera.updateProjectionMatrix();
  }

  function getInteractionAt(event) {
    if (!world) return null;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(world.interactionTargets, false);
    return hits[0]?.object.userData.interaction || null;
  }

  function updateFollowCamera(delta, snap = false) {
    if (!world) return;
    const actor = world.actor.root;
    cameraForward.set(0, 0, 1).applyQuaternion(actor.quaternion);
    desiredCameraPosition.copy(actor.position).addScaledVector(cameraForward, -4.8);
    desiredCameraPosition.x = THREE.MathUtils.clamp(
      desiredCameraPosition.x,
      -ROOM_SIZE.columns * CELL_SIZE / 2 + 1.1,
      ROOM_SIZE.columns * CELL_SIZE / 2 - 1.1
    );
    desiredCameraPosition.z = THREE.MathUtils.clamp(
      desiredCameraPosition.z,
      -ROOM_SIZE.rows * CELL_SIZE / 2 + 1,
      ROOM_SIZE.rows * CELL_SIZE / 2 - 1
    );
    desiredCameraPosition.y = actor.position.y + 2.8;
    cameraFocus.copy(actor.position).addScaledVector(cameraForward, 3.2);
    cameraFocus.y += .9;
    if (snap) {
      camera.position.copy(desiredCameraPosition);
    } else {
      camera.position.lerp(desiredCameraPosition, 1 - Math.exp(-5 * delta));
    }
    camera.lookAt(cameraFocus);
  }

  canvas.addEventListener("pointermove", (event) => {
    const interaction = getInteractionAt(event);
    hoveredObject = interaction?.item || null;
    canvas.style.cursor = interaction ? "pointer" : "default";
  });
  canvas.addEventListener("pointerleave", () => {
    hoveredObject = null;
    canvas.style.cursor = "default";
  });
  canvas.addEventListener("click", (event) => {
    const interaction = getInteractionAt(event);
    if (!interaction) return;
    if (interaction.type === "item") handlers?.onItemClick(interaction.item);
    else handlers?.onDoorClick();
  });

  renderer.setAnimationLoop(() => {
    timer.update();
    const delta = Math.min(timer.getDelta(), .05);
    elapsed = timer.getElapsed();
    updateRoomWorld(world, delta, elapsed);
    updateFollowCamera(delta);
    if (world) {
      world.itemObjects.forEach(({ object, item, glow }, index) => {
        const hovered = hoveredObject === item;
        const targetScale = hovered ? 1.12 : 1;
        object.scale.x = THREE.MathUtils.damp(object.scale.x, targetScale, 9, delta);
        object.scale.y = THREE.MathUtils.damp(object.scale.y, targetScale, 9, delta);
        object.scale.z = THREE.MathUtils.damp(object.scale.z, targetScale, 9, delta);
        const near = !item.found && isAdjacent(world.playerPosition, item);
        const glowTarget = hovered || near ? .34 + Math.sin(elapsed * 3 + index) * .07 : 0;
        glow.material.opacity = THREE.MathUtils.damp(glow.material.opacity, glowTarget, 8, delta);
      });
    }
    renderer.render(scene, camera);
  });

  function render(level, levelIndex, player, items, nextHandlers) {
    handlers = nextHandlers;
    if (world) {
      scene.remove(world.group);
      disposeRoomWorld(world);
    }
    world = createRoomWorld(level, levelIndex, player, items);
    world.playerPosition = { x: player.x, y: player.y };
    hemisphere.color.set(world.palette.ambient);
    hemisphere.groundColor.set(world.palette.floor);
    keyLight.color.set(world.palette.key);
    fillLight.color.set(world.palette.fill);
    keyLight.intensity = 2.8 + (world.design.paletteIndex % 4) * .18;
    fillLight.intensity = .85 + (world.design.paletteIndex % 3) * .14;
    renderer.toneMappingExposure = 1.08 + (world.design.paletteIndex % 5) * .04;
    scene.background = new THREE.Color(world.palette.wall).multiplyScalar(.52);
    scene.fog = new THREE.Fog(scene.background, 24, 48);
    scene.add(world.group);
    updateFollowCamera(0, true);
    hoveredObject = null;
  }

  function move(player, direction) {
    if (!world) return;
    const position = gridToWorld(player.x, player.y);
    world.playerPosition = { x: player.x, y: player.y };
    world.actor.target.set(position.x, world.actor.root.position.y, position.z);
    const movement = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0]
    }[direction];
    if (movement) world.actor.targetYaw = Math.atan2(movement[0], movement[1]);
  }

  function updateProximity(player) {
    if (!world) return;
    world.playerPosition = { x: player.x, y: player.y };
    world.door.userData.open = player.x >= 11 && player.y === 4;
  }

  return { render, move, updateProximity };
}
