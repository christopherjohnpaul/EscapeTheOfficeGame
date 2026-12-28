import * as THREE from "three";
import { ROOM_FURNITURE, ROOM_SIZE } from "../data/room-config.js";

export const CELL_SIZE = 1.5;

const PALETTES = [
  { floor: 0x7d6948, wall: 0x2a4149, wood: 0x735039, accent: 0xe9bb70, light: 0xffd49a },
  { floor: 0x58706c, wall: 0x253d43, wood: 0x715943, accent: 0xb9d3bb, light: 0xd4e7c2 },
  { floor: 0x6a6255, wall: 0x333e49, wood: 0x68513f, accent: 0xe0b989, light: 0xffd1a0 },
  { floor: 0x536a78, wall: 0x223541, wood: 0x765741, accent: 0x9fc8d6, light: 0xc5e8ff },
  { floor: 0x76664d, wall: 0x36464a, wood: 0x66503e, accent: 0xd8b977, light: 0xffd997 }
];

const ITEM_COLORS = [0xe3b765, 0x88c4ae, 0xd8876c, 0x78a9cc, 0xb69ad6, 0xe09259];

export function gridToWorld(x, y) {
  return new THREE.Vector3(
    (x - (ROOM_SIZE.columns - 1) / 2) * CELL_SIZE,
    0,
    (y - (ROOM_SIZE.rows - 1) / 2) * CELL_SIZE
  );
}

function material(color, roughness = .72, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addMesh(parent, geometry, meshMaterial, position, options = {}) {
  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.position.set(position.x || 0, position.y || 0, position.z || 0);
  mesh.castShadow = options.castShadow !== false;
  mesh.receiveShadow = options.receiveShadow !== false;
  parent.add(mesh);
  return mesh;
}

function addBox(parent, width, height, depth, meshMaterial, x, y, z, options) {
  return addMesh(parent, new THREE.BoxGeometry(width, height, depth), meshMaterial, { x, y, z }, options);
}

function addCylinder(parent, radiusTop, radiusBottom, height, meshMaterial, x, y, z, segments = 12) {
  return addMesh(parent, new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), meshMaterial, { x, y, z });
}

function addSphere(parent, radius, meshMaterial, x, y, z, scale = [1, 1, 1], segments = 12) {
  const sphere = addMesh(parent, new THREE.SphereGeometry(radius, segments, Math.max(8, segments - 2)), meshMaterial, { x, y, z });
  sphere.scale.set(...scale);
  return sphere;
}

function createMaterialSet(palette) {
  const wood = material(palette.wood);
  return {
    wall: material(palette.wall),
    trim: material(0x536267, .55, .28),
    floor: Array.from({ length: 5 }, (_, index) => {
      const shade = new THREE.Color(palette.floor).offsetHSL(0, .025 * (index - 2), .045 * (index - 2));
      return new THREE.MeshStandardMaterial({ color: shade, roughness: .82 });
    }),
    wood,
    woodLight: material(0x9b7752),
    woodDark: material(0x49382d),
    metal: material(0x899493, .34, .68),
    metalDark: material(0x354347, .42, .62),
    paper: material(0xe8dfc7, .94),
    paperLine: material(0xb9aa8c, .9),
    plantPot: material(0xa96040),
    soil: material(0x352d23),
    leaf: material(0x5f8c62, .83),
    leafLight: material(0x8eaa6a, .8),
    screen: new THREE.MeshStandardMaterial({ color: 0x426b78, emissive: 0x16323b, roughness: .34 }),
    lamp: new THREE.MeshStandardMaterial({ color: palette.light, emissive: palette.light, emissiveIntensity: 1.6, roughness: .35 }),
    accent: material(palette.accent, .3, .56),
    shoe: material(0x20272a, .42),
    suit: material(0x345260, .66),
    suitLight: material(0x527581, .62),
    shirt: material(0xe2ddcf, .91),
    tie: material(0xa85f4f, .52),
    skin: material(0xd4a17c, .78),
    hair: material(0x322722, .86)
  };
}

function addFloor(group, mats) {
  const width = ROOM_SIZE.columns * CELL_SIZE;
  const depth = ROOM_SIZE.rows * CELL_SIZE;
  addBox(group, width + .5, .28, depth + .5, mats.metalDark, 0, -.2, 0);
  addBox(group, width, .1, depth, mats.woodDark, 0, -.03, 0, { castShadow: false });

  const tileGeometry = new THREE.BoxGeometry(CELL_SIZE - .035, .055, CELL_SIZE - .035);
  for (let y = 0; y < ROOM_SIZE.rows; y += 1) {
    for (let x = 0; x < ROOM_SIZE.columns; x += 1) {
      const position = gridToWorld(x, y);
      const tileMaterial = mats.floor[(x * 3 + y * 2) % mats.floor.length];
      addMesh(group, tileGeometry, tileMaterial, { x: position.x, y: .045, z: position.z });
    }
  }
}

function addWalls(group, mats) {
  const width = ROOM_SIZE.columns * CELL_SIZE;
  const depth = ROOM_SIZE.rows * CELL_SIZE;
  const wallHeight = 3.2;
  addBox(group, width + .2, wallHeight, .24, mats.wall, 0, wallHeight / 2 - .02, -depth / 2);
  addBox(group, .24, wallHeight, depth, mats.wall, -width / 2, wallHeight / 2 - .02, 0);

  const doorRow = 4;
  for (let y = 0; y < ROOM_SIZE.rows; y += 1) {
    if (y === doorRow) continue;
    const position = gridToWorld(ROOM_SIZE.columns - 1, y);
    addBox(group, .24, wallHeight, CELL_SIZE - .04, mats.wall, width / 2, wallHeight / 2 - .02, position.z);
  }

  addBox(group, width + .05, .16, .3, mats.trim, 0, .14, -depth / 2 + .17);
  for (const x of [-5.5, -.5, 4.5]) {
    addBox(group, 3.5, 1.35, .08, mats.screen, x, 2.05, -depth / 2 + .15, { castShadow: false });
    addBox(group, .09, 1.55, .14, mats.trim, x - 1.78, 2.05, -depth / 2 + .15);
    addBox(group, .09, 1.55, .14, mats.trim, x + 1.78, 2.05, -depth / 2 + .15);
    addBox(group, 3.62, .09, .14, mats.trim, x, 2.83, -depth / 2 + .15);
    addBox(group, .09, 1.35, .15, mats.trim, x, 2.05, -depth / 2 + .15);
  }

  for (const x of [-9.7, -3.4, 3.4, 9.7]) {
    addBox(group, .12, 3.25, .16, mats.trim, x, 1.6, -depth / 2 + .08);
  }
}

function createChair(group, mats, x, z) {
  const chair = new THREE.Group();
  chair.position.set(x, 0, z);
  group.add(chair);
  addBox(chair, .72, .12, .66, mats.wood, 0, .65, 0);
  addBox(chair, .72, .7, .12, mats.woodDark, 0, 1.02, -.26);
  for (const dx of [-.25, .25]) {
    for (const dz of [-.2, .2]) addBox(chair, .07, .62, .07, mats.metalDark, dx, .32, dz);
  }
}

function createCabinet(group, mats, x, z) {
  const cabinet = new THREE.Group();
  cabinet.position.set(x, 0, z);
  group.add(cabinet);
  addBox(cabinet, .94, 1.28, .76, mats.metal, 0, .7, 0);
  addBox(cabinet, 1, .1, .82, mats.trim, 0, 1.37, 0);
  for (let drawer = 0; drawer < 3; drawer += 1) {
    const y = .37 + drawer * .37;
    addBox(cabinet, .77, .31, .035, mats.metalDark, 0, y, .4);
    addBox(cabinet, .21, .035, .045, mats.accent, 0, y, .43);
  }
}

function createPlant(group, mats, x, z) {
  const plant = new THREE.Group();
  plant.position.set(x, .05, z);
  group.add(plant);
  addCylinder(plant, .29, .23, .42, mats.plantPot, 0, .22, 0);
  addCylinder(plant, .28, .28, .05, mats.soil, 0, .43, 0);
  const leaves = new THREE.Group();
  leaves.position.y = .44;
  plant.add(leaves);
  for (let index = 0; index < 7; index += 1) {
    const angle = index * Math.PI * 2 / 7;
    const leaf = addSphere(
      leaves,
      .22,
      index % 2 ? mats.leaf : mats.leafLight,
      Math.cos(angle) * .22,
      .42 + (index % 3) * .14,
      Math.sin(angle) * .22,
      [.56, 1.18, .56],
      10
    );
    leaf.rotation.z = Math.cos(angle) * -.5;
    leaf.rotation.x = Math.sin(angle) * .5;
  }
  plant.userData.leaves = leaves;
  return plant;
}

function createBooks(group, mats, x, z) {
  const colors = [0x9c5e47, 0x667c69, 0x4e687b];
  for (let index = 0; index < 3; index += 1) {
    const bookMat = material(colors[index], .78);
    const book = addBox(group, .76 - index * .08, .13, .52, bookMat, x, .14 + index * .14, z);
    book.rotation.y = (index - 1) * .07;
    addBox(group, .05, .095, .54, mats.paper, x - .34 + index * .04, .14 + index * .14, z);
  }
}

function createPackage(group, mats, x, z) {
  const box = addMesh(group, new THREE.BoxGeometry(.8, .68, .68), mats.woodLight, { x, y: .39, z });
  box.rotation.y = .12;
  addBox(group, .13, .7, .69, mats.paperLine, x, .39, z);
  addBox(group, .81, .1, .69, mats.paperLine, x, .66, z);
  addBox(group, .23, .16, .02, mats.paper, x, .5, z + .35);
}

function createPrinter(group, mats, x, z) {
  addBox(group, .94, .46, .74, mats.metal, x, .36, z);
  addBox(group, .86, .12, .68, mats.trim, x, .65, z - .02);
  addBox(group, .56, .11, .42, mats.paper, x, .73, z - .16);
  addBox(group, .58, .08, .22, mats.metalDark, x, .18, z + .3);
  addSphere(group, .035, mats.lamp, x + .32, .52, z + .38, [1, .75, 1], 8);
}

function createComputer(group, mats, x, z) {
  addBox(group, .82, .58, .12, mats.metalDark, x, .78, z - .12);
  addBox(group, .72, .46, .035, mats.screen, x, .8, z - .04, { castShadow: false });
  addBox(group, .1, .24, .12, mats.metal, x, .37, z - .12);
  addBox(group, .42, .08, .34, mats.metal, x, .22, z - .12);
  addBox(group, .76, .07, .24, mats.metal, x, .12, z + .35);
  for (let key = 0; key < 7; key += 1) {
    addBox(group, .055, .012, .035, mats.paper, x - .28 + key * .09, .16, z + .35, { castShadow: false });
  }
}

function createDeskLamp(group, mats, x, z) {
  addCylinder(group, .23, .28, .1, mats.metalDark, x, .07, z);
  addCylinder(group, .045, .05, .86, mats.metal, x, .53, z);
  const shade = addMesh(group, new THREE.ConeGeometry(.38, .43, 12, 1, true), mats.wood, { x, y: 1.03, z });
  shade.rotation.x = Math.PI;
  addSphere(group, .15, mats.lamp, x, .82, z, [1, .6, 1], 12);
  const light = new THREE.PointLight(mats.lamp.color, 7, 5, 2);
  light.position.set(x, .85, z);
  group.add(light);
}

function createFurniture(group, mats, furniture) {
  const position = gridToWorld(furniture.x, furniture.y);
  switch (furniture.icon) {
    case "🪑":
      createChair(group, mats, position.x, position.z);
      break;
    case "🗄️":
    case "🗃️":
      createCabinet(group, mats, position.x, position.z);
      break;
    case "📚":
      createBooks(group, mats, position.x, position.z);
      break;
    case "📦":
      createPackage(group, mats, position.x, position.z);
      break;
    case "🖨️":
      createPrinter(group, mats, position.x, position.z);
      break;
    case "🖥️":
      createComputer(group, mats, position.x, position.z);
      break;
    case "💡":
      createDeskLamp(group, mats, position.x, position.z);
      break;
    case "🪴":
      return createPlant(group, mats, position.x, position.z);
    default:
      break;
  }
}

function createExitDoor(group, mats) {
  const door = new THREE.Group();
  door.position.set(ROOM_SIZE.columns * CELL_SIZE / 2 - .3, 0, 0);
  door.rotation.y = Math.PI / 2;
  door.userData.interaction = { type: "door" };
  group.add(door);

  addBox(door, 1.48, .16, .24, mats.trim, 0, 2.6, 0);
  addBox(door, .16, 2.65, .25, mats.trim, -.66, 1.32, 0);
  addBox(door, .16, 2.65, .25, mats.trim, .66, 1.32, 0);
  const leafPivot = new THREE.Group();
  leafPivot.position.set(-.56, 0, .04);
  leafPivot.userData.doorLeaf = true;
  door.add(leafPivot);
  addBox(leafPivot, 1.1, 2.35, .14, mats.wood, .55, 1.2, 0);
  addBox(leafPivot, .98, 2.21, .025, mats.woodDark, .55, 1.2, .08);
  addBox(leafPivot, .85, 2.08, .035, mats.wood, .55, 1.2, .105);
  addSphere(leafPivot, .07, mats.accent, .96, 1.18, .2, [1, 1, .6], 10);
  addBox(door, .05, .34, .06, mats.metalDark, -.5, 1.27, .23);
  addBox(door, .05, .34, .06, mats.metalDark, .5, 1.27, .23);
  door.userData.leafPivot = leafPivot;
  return door;
}

function createPlayer(mats, player) {
  const root = new THREE.Group();
  const position = gridToWorld(player.x, player.y);
  root.position.set(position.x, .08, position.z);
  root.rotation.order = "YXZ";
  root.rotation.y = Math.PI;

  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  leftLeg.position.set(-.16, .76, 0);
  rightLeg.position.set(.16, .76, 0);
  root.add(leftLeg, rightLeg);
  for (const [leg, offset] of [[leftLeg, -.04], [rightLeg, .04]]) {
    addMesh(leg, new THREE.CapsuleGeometry(.115, .42, 4, 8), mats.suit, { x: 0, y: -.25, z: 0 });
    addBox(leg, .23, .13, .38, mats.shoe, 0, -.58, .09 + offset);
  }

  const torso = new THREE.Group();
  torso.position.y = 1.11;
  root.add(torso);
  addMesh(torso, new THREE.CapsuleGeometry(.29, .48, 4, 10), mats.suit, { x: 0, y: .08, z: 0 });
  addMesh(torso, new THREE.CylinderGeometry(.13, .21, .53, 5), mats.shirt, { x: 0, y: .1, z: .245 });
  addMesh(torso, new THREE.ConeGeometry(.075, .37, 4), mats.tie, { x: 0, y: .02, z: .37 });
  for (const side of [-1, 1]) {
    addSphere(torso, .025, mats.accent, side * .17, .14, .26, [1, 1, .65], 8);
  }

  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  leftArm.position.set(-.34, 1.43, 0);
  rightArm.position.set(.34, 1.43, 0);
  root.add(leftArm, rightArm);
  for (const arm of [leftArm, rightArm]) {
    addMesh(arm, new THREE.CapsuleGeometry(.085, .4, 4, 8), mats.suit, { x: 0, y: -.25, z: 0 });
    addSphere(arm, .095, mats.skin, 0, -.53, .02, [1, 1.05, .9], 10);
  }

  const head = new THREE.Group();
  head.position.set(0, 1.75, .02);
  root.add(head);
  addSphere(head, .255, mats.skin, 0, .1, .02, [1, 1.08, .9], 14);
  const hair = addMesh(head, new THREE.SphereGeometry(.26, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.hair, { x: 0, y: .19, z: .02 });
  hair.scale.set(1, .88, .94);
  addSphere(head, .033, mats.hair, 0, .31, -.09, [1.3, .7, 1], 8);
  addSphere(head, .026, mats.shoe, -.09, .12, .245, [1, .7, .5], 8);
  addSphere(head, .026, mats.shoe, .09, .12, .245, [1, .7, .5], 8);
  addSphere(head, .028, mats.skin, 0, .065, .27, [.9, 1.15, .8], 8);

  return {
    root,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    torso,
    head,
    target: position,
    targetYaw: Math.PI,
    walkPhase: 0,
    moving: false
  };
}

function createClueObject(group, mats, x, z) {
  const paper = material(0xe7dfca, .94);
  const note = new THREE.Group();
  note.position.set(x, .14, z);
  note.rotation.y = .16;
  group.add(note);
  addBox(note, .66, .045, .48, mats.woodDark, 0, -.015, 0);
  addBox(note, .61, .035, .43, paper, 0, .022, 0);
  for (let line = 0; line < 3; line += 1) {
    addBox(note, .39 - line * .04, .008, .016, mats.paperLine, -.02, .045, -.1 + line * .08, { castShadow: false });
  }
  addBox(note, .11, .018, .06, mats.accent, .2, .046, .14, { castShadow: false });
  return note;
}

function createKeyObject(group, mats, x, z) {
  const key = new THREE.Group();
  key.position.set(x, .21, z);
  group.add(key);
  const gold = new THREE.MeshStandardMaterial({ color: 0xe5ba62, metalness: .78, roughness: .24, emissive: 0x49320f, emissiveIntensity: .35 });
  const ring = addMesh(key, new THREE.TorusGeometry(.17, .045, 8, 20), gold, { x: -.18, y: 0, z: 0 });
  ring.rotation.x = Math.PI / 2;
  addBox(key, .43, .06, .06, gold, .13, 0, 0);
  addBox(key, .07, .17, .06, gold, .27, -.07, 0);
  addBox(key, .07, .12, .06, gold, .05, -.055, 0);
  key.rotation.y = -.36;
  return key;
}

function createKeepsakeObject(group, x, z, index) {
  const color = ITEM_COLORS[index % ITEM_COLORS.length];
  const artifactMaterial = new THREE.MeshStandardMaterial({
    color,
    metalness: .48,
    roughness: .27,
    emissive: color,
    emissiveIntensity: .28
  });
  const artifact = new THREE.Group();
  artifact.position.set(x, .34, z);
  group.add(artifact);
  addMesh(artifact, new THREE.DodecahedronGeometry(.21, 0), artifactMaterial, { x: 0, y: 0, z: 0 });
  const ring = addMesh(artifact, new THREE.TorusGeometry(.28, .025, 6, 24), artifactMaterial, { x: 0, y: 0, z: 0 });
  ring.rotation.x = Math.PI / 2;
  addSphere(artifact, .07, material(0xffedc4, .2, .6), 0, .24, 0, [1, .8, 1], 10);
  return artifact;
}

function createItemObject(group, item, index, mats) {
  const position = gridToWorld(item.x, item.y);
  const object = item.type === "key"
    ? createKeyObject(group, mats, position.x, position.z)
    : item.type === "clue"
      ? createClueObject(group, mats, position.x, position.z)
      : createKeepsakeObject(group, position.x, position.z, index);
  object.userData.item = item;
  object.userData.baseY = object.position.y;
  object.userData.found = item.found;
  if (item.found) {
    object.traverse((child) => {
      if (!child.isMesh) return;
      child.material = child.material.clone();
      child.material.transparent = true;
      child.material.opacity = .3;
    });
  }

  const glowMaterial = new THREE.MeshBasicMaterial({
    color: item.type === "key" ? 0xf0c46d : 0x9bc4bf,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const glow = addMesh(group, new THREE.RingGeometry(.31, .4, 32), glowMaterial, { x: position.x, y: .09, z: position.z }, { castShadow: false });
  glow.rotation.x = -Math.PI / 2;
  glow.userData.item = item;
  return { item, object, glow };
}

function registerInteractionTargets(itemObjects, door) {
  const targets = [];
  for (const { object, item } of itemObjects) {
    object.traverse((child) => {
      if (!child.isMesh) return;
      child.userData.interaction = { type: "item", item };
      targets.push(child);
    });
  }
  door.traverse((child) => {
    if (!child.isMesh) return;
    child.userData.interaction = { type: "door" };
    targets.push(child);
  });
  return targets;
}

export function createRoomWorld(level, levelIndex, player, items) {
  const palette = PALETTES[Math.floor(levelIndex / 6) % PALETTES.length];
  const group = new THREE.Group();
  const mats = createMaterialSet(palette);
  const plants = [];

  addFloor(group, mats);
  addWalls(group, mats);
  ROOM_FURNITURE.forEach((furniture) => {
    const plant = createFurniture(group, mats, furniture);
    if (plant) plants.push(plant);
  });
  const door = createExitDoor(group, mats);
  const itemObjects = items.map((item, index) => createItemObject(group, item, index, mats));
  const actor = createPlayer(mats, player);
  group.add(actor.root);

  const pointLight = new THREE.PointLight(palette.light, 9, 10, 2);
  pointLight.position.set(-.75, 2.8, -4.5);
  group.add(pointLight);

  const world = { group, actor, door, itemObjects, plants, palette, level, levelIndex };
  world.interactionTargets = registerInteractionTargets(itemObjects, door);
  return world;
}

export function updateRoomWorld(world, delta, elapsed) {
  if (!world) return;
  const { actor } = world;
  const distance = Math.hypot(actor.target.x - actor.root.position.x, actor.target.z - actor.root.position.z);
  actor.moving = distance > .025;
  actor.root.position.x = THREE.MathUtils.damp(actor.root.position.x, actor.target.x, 11, delta);
  actor.root.position.z = THREE.MathUtils.damp(actor.root.position.z, actor.target.z, 11, delta);

  const targetRotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), actor.targetYaw);
  actor.root.quaternion.slerp(targetRotation, Math.min(1, delta * 9));
  if (actor.moving) {
    actor.walkPhase += delta * 12;
  }
  const stride = actor.moving ? Math.sin(actor.walkPhase) : 0;
  actor.leftLeg.rotation.x = THREE.MathUtils.damp(actor.leftLeg.rotation.x, stride * .52, 16, delta);
  actor.rightLeg.rotation.x = THREE.MathUtils.damp(actor.rightLeg.rotation.x, -stride * .52, 16, delta);
  actor.leftArm.rotation.x = THREE.MathUtils.damp(actor.leftArm.rotation.x, -stride * .36, 16, delta);
  actor.rightArm.rotation.x = THREE.MathUtils.damp(actor.rightArm.rotation.x, stride * .36, 16, delta);
  actor.torso.position.y = THREE.MathUtils.damp(actor.torso.position.y, 1.11 + (actor.moving ? Math.abs(stride) * .045 : Math.sin(elapsed * 1.8) * .012), 12, delta);
  actor.head.position.y = THREE.MathUtils.damp(actor.head.position.y, 1.75 + (actor.moving ? Math.abs(stride) * .022 : 0), 12, delta);
  actor.root.position.y = THREE.MathUtils.damp(actor.root.position.y, .08 + (actor.moving ? Math.abs(stride) * .045 : 0), 12, delta);

  world.plants.forEach((plant, index) => {
    plant.userData.leaves.rotation.z = Math.sin(elapsed * .8 + index * 1.7) * .035;
    plant.userData.leaves.rotation.x = Math.cos(elapsed * .65 + index) * .025;
  });

  world.itemObjects.forEach(({ item, object }, index) => {
    if (item.found) return;
    object.position.y = object.userData.baseY + Math.sin(elapsed * 2.1 + index * .8) * .08;
    object.rotation.y += delta * (item.type === "key" ? .48 : .22);
  });

  const leaf = world.door.userData.leafPivot;
  if (leaf && world.door.userData.open) {
    leaf.rotation.y = THREE.MathUtils.damp(leaf.rotation.y, -.92, 4, delta);
  } else if (leaf) {
    leaf.rotation.y = THREE.MathUtils.damp(leaf.rotation.y, 0, 5, delta);
  }
}

export function disposeRoomWorld(world) {
  if (!world) return;
  const geometries = new Set();
  const materials = new Set();
  world.group.traverse((object) => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    const objectMaterials = Array.isArray(object.material) ? object.material : [object.material];
    objectMaterials.forEach((meshMaterial) => materials.add(meshMaterial));
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((meshMaterial) => meshMaterial.dispose());
}
