import * as THREE from "three";
import { getRoomDesign, ROOM_SIZE } from "../data/room-config.js";

export const CELL_SIZE = 1.5;

const PALETTES = [
  { floor: 0x7d6948, wall: 0x2a4149, wood: 0x735039, accent: 0xe9bb70, light: 0xffd49a, sky: 0x24465c, skyline: 0x172b3b, ambient: 0xdce9e7, key: 0xffdfb7, fill: 0x9bc4d5 },
  { floor: 0x58706c, wall: 0x253d43, wood: 0x715943, accent: 0xb9d3bb, light: 0xd4e7c2, sky: 0x284c50, skyline: 0x1b3435, ambient: 0xd4e7dc, key: 0xd9f0c4, fill: 0x8dbdc0 },
  { floor: 0x6a6255, wall: 0x333e49, wood: 0x68513f, accent: 0xe0b989, light: 0xffd1a0, sky: 0x3f4959, skyline: 0x202c3a, ambient: 0xe3e0d9, key: 0xffd0a6, fill: 0xb0c3d2 },
  { floor: 0x536a78, wall: 0x223541, wood: 0x765741, accent: 0x9fc8d6, light: 0xc5e8ff, sky: 0x1e4761, skyline: 0x132d40, ambient: 0xd1e8f4, key: 0xc0eaff, fill: 0x89b6d2 },
  { floor: 0x76664d, wall: 0x36464a, wood: 0x66503e, accent: 0xd8b977, light: 0xffd997, sky: 0x495443, skyline: 0x28362e, ambient: 0xe6e1d0, key: 0xffd997, fill: 0xb4c7a6 },
  { floor: 0x5c514c, wall: 0x3b3339, wood: 0x754b45, accent: 0xe79f89, light: 0xffc4a4, sky: 0x563f52, skyline: 0x342a3d, ambient: 0xedd9d6, key: 0xffc0a3, fill: 0xb998b1 },
  { floor: 0x5d665f, wall: 0x293d3a, wood: 0x6f5842, accent: 0xd6c187, light: 0xffdfaa, sky: 0x395451, skyline: 0x1f3436, ambient: 0xe1e7d8, key: 0xffdfa9, fill: 0xa2c8bc },
  { floor: 0x464e66, wall: 0x242d46, wood: 0x544d64, accent: 0x98a9e4, light: 0xbac8ff, sky: 0x303f70, skyline: 0x1a2446, ambient: 0xd7d8ef, key: 0xc4caff, fill: 0x9ca9db },
  { floor: 0x66534b, wall: 0x332a35, wood: 0x795442, accent: 0xe2a878, light: 0xffcd94, sky: 0x4c3a53, skyline: 0x2c293d, ambient: 0xe7d9d4, key: 0xffca98, fill: 0xc39ab0 },
  { floor: 0x5a5d50, wall: 0x2b3935, wood: 0x685b43, accent: 0xcbb377, light: 0xf3d79d, sky: 0x3e5048, skyline: 0x263531, ambient: 0xe0e4d7, key: 0xf6d8a2, fill: 0xa9c4a9 },
  { floor: 0x6a6053, wall: 0x353943, wood: 0x67503f, accent: 0xcbb78c, light: 0xffe1b5, sky: 0x414858, skyline: 0x252a39, ambient: 0xe6e2d9, key: 0xffd9b2, fill: 0xb3c1d0 },
  { floor: 0x516858, wall: 0x233d39, wood: 0x66513e, accent: 0x9bcb97, light: 0xcaf0b2, sky: 0x2c584e, skyline: 0x1a3734, ambient: 0xd6e8d9, key: 0xcaf1b6, fill: 0x8ec5a7 },
  { floor: 0x51585e, wall: 0x292f39, wood: 0x5c4c43, accent: 0xb5c3d0, light: 0xd6e6f4, sky: 0x354a5b, skyline: 0x1d2b37, ambient: 0xd8e2eb, key: 0xd7e9f8, fill: 0x8eabc1 },
  { floor: 0x625e49, wall: 0x313a39, wood: 0x70553e, accent: 0xe4c26d, light: 0xffe29b, sky: 0x43524d, skyline: 0x293a37, ambient: 0xe5e5d7, key: 0xffe39e, fill: 0xb3c9b0 },
  { floor: 0x53616b, wall: 0x2b3541, wood: 0x655144, accent: 0xb9d7e5, light: 0xd5efff, sky: 0x344c64, skyline: 0x1e3048, ambient: 0xdde8ee, key: 0xd9efff, fill: 0x9dbbd3 }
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
    trim: material(new THREE.Color(palette.wall).lerp(new THREE.Color(palette.accent), .38), .55, .28),
    wallAccent: material(palette.accent, .46, .22),
    windowSky: material(palette.sky, .48),
    windowCity: material(palette.skyline, .66),
    windowGlass: new THREE.MeshStandardMaterial({
      color: 0x9bc7d7,
      roughness: .2,
      metalness: .18,
      transparent: true,
      opacity: .48,
      depthWrite: false
    }),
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

function addFloor(group, mats, design) {
  const width = ROOM_SIZE.columns * CELL_SIZE;
  const depth = ROOM_SIZE.rows * CELL_SIZE;
  addBox(group, width + .5, .28, depth + .5, mats.metalDark, 0, -.2, 0);
  addBox(group, width, .1, depth, mats.woodDark, 0, -.03, 0, { castShadow: false });

  const tileGeometry = new THREE.BoxGeometry(CELL_SIZE - .035, .055, CELL_SIZE - .035);
  for (let y = 0; y < ROOM_SIZE.rows; y += 1) {
    for (let x = 0; x < ROOM_SIZE.columns; x += 1) {
      const position = gridToWorld(x, y);
      const tile = design.wallStyle % 2
        ? x + y * 2 + (x % 2) * y
        : x * 3 + y * 2;
      const tileMaterial = mats.floor[tile % mats.floor.length];
      addMesh(group, tileGeometry, tileMaterial, { x: position.x, y: .045, z: position.z });
    }
  }
}

function addWindows(group, mats, design) {
  const width = ROOM_SIZE.columns * CELL_SIZE;
  const depth = ROOM_SIZE.rows * CELL_SIZE;
  const windows = design.windows;
  const y = 2.12;
  const z = -depth / 2 + .2;

  windows.centers.forEach((center, index) => {
    const windowWidth = windows.widths?.[index] || windows.width;
    const windowHeight = windows.height;
    const bottom = y - windowHeight / 2;
    const top = y + windowHeight / 2;

    addBox(group, windowWidth + .22, windowHeight + .22, .1, mats.trim, center, y, z);
    addBox(group, windowWidth, windowHeight, .045, mats.windowSky, center, y, z + .06, { castShadow: false });
    for (let building = 0; building < 4; building += 1) {
      const buildingWidth = windowWidth * (.12 + (building % 2) * .035);
      const buildingHeight = windowHeight * (.22 + ((building + index) % 3) * .1);
      const buildingX = center - windowWidth * .4 + building * windowWidth * .25;
      addBox(
        group,
        buildingWidth,
        buildingHeight,
        .025,
        mats.windowCity,
        buildingX,
        bottom + buildingHeight / 2,
        z + .09,
        { castShadow: false }
      );
    }

    addBox(group, windowWidth, windowHeight, .025, mats.windowGlass, center, y, z + .12, { castShadow: false });
    addBox(group, windowWidth + .12, .09, .12, mats.trim, center, top + .04, z + .12);
    addBox(group, windowWidth + .12, .09, .16, mats.trim, center, bottom - .04, z + .12);
    for (const side of [-1, 1]) {
      addBox(group, .09, windowHeight + .08, .12, mats.trim, center + side * (windowWidth / 2 + .015), y, z + .12);
    }

    if (design.windowStyle % 3 === 0) {
      addBox(group, .07, windowHeight, .14, mats.trim, center, y, z + .16);
    } else if (design.windowStyle % 3 === 1) {
      for (let blind = 0; blind < 5; blind += 1) {
        addBox(group, windowWidth, .045, .045, mats.wallAccent, center, top - .15 - blind * .15, z + .15, { castShadow: false });
      }
    } else {
      addBox(group, .055, windowHeight, .14, mats.wallAccent, center, y, z + .16);
      addBox(group, windowWidth, .055, .14, mats.wallAccent, center, y, z + .16);
    }
  });
}

function addWallTreatment(group, mats, design) {
  const width = ROOM_SIZE.columns * CELL_SIZE;
  const depth = ROOM_SIZE.rows * CELL_SIZE;
  const backZ = -depth / 2 + .16;
  const treatment = design.wallStyle;

  if (treatment % 3 === 0) {
    addBox(group, width, .2, .08, mats.wallAccent, 0, .62, backZ, { castShadow: false });
    for (const x of [-9, -6.5, -4, 4, 6.5, 9]) {
      addBox(group, .055, 2.65, .05, mats.trim, x, 1.65, backZ, { castShadow: false });
    }
  } else if (treatment % 3 === 1) {
    addBox(group, width, .09, .08, mats.wallAccent, 0, 1.02, backZ, { castShadow: false });
    addBox(group, width, .09, .08, mats.trim, 0, .55, backZ, { castShadow: false });
    for (const x of [-10, -7, -4, -1, 2, 5, 8, 10.5]) {
      addBox(group, 1.9, .055, .05, mats.wallAccent, x, .78, backZ, { castShadow: false });
    }
  } else {
    addBox(group, width, .08, .08, mats.wallAccent, 0, .48, backZ, { castShadow: false });
    for (const x of [-9.5, -6, -2.5, 1, 4.5, 8]) {
      addBox(group, 2.55, .055, .05, mats.trim, x, .76, backZ, { castShadow: false });
      addBox(group, .055, .52, .05, mats.trim, x - 1.25, .75, backZ, { castShadow: false });
      addBox(group, .055, .52, .05, mats.trim, x + 1.25, .75, backZ, { castShadow: false });
    }
  }

  const sideX = -width / 2 + .16;
  addBox(group, .08, .14, depth, mats.wallAccent, sideX, .48, 0, { castShadow: false });
}

function addWalls(group, mats, design) {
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
  for (const x of [-9.7, -3.4, 3.4, 9.7]) {
    addBox(group, .12, 3.25, .16, mats.trim, x, 1.6, -depth / 2 + .08);
  }

  addWindows(group, mats, design);
  addWallTreatment(group, mats, design);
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

function createCouch(group, mats, x, z) {
  const upholstery = material(0x56766f, .86);
  addBox(group, 1.45, .35, .72, upholstery, x, .48, z);
  addBox(group, 1.45, .66, .18, upholstery, x, .88, z - .29);
  for (const side of [-1, 1]) {
    addBox(group, .2, .62, .72, upholstery, x + side * .63, .72, z);
    addBox(group, .08, .37, .08, mats.woodDark, x + side * .5, .18, z + .22);
  }
}

function createCoffeeStation(group, mats, x, z) {
  addBox(group, .95, .76, .68, mats.wood, x, .44, z);
  addBox(group, .86, .09, .61, mats.trim, x, .86, z);
  addBox(group, .48, .42, .34, mats.metalDark, x, 1.12, z - .06);
  addBox(group, .34, .18, .04, mats.screen, x, 1.13, z + .12, { castShadow: false });
  addCylinder(group, .09, .075, .14, mats.paper, x + .24, .97, z + .12);
  addBox(group, .12, .035, .035, mats.metal, x + .34, .99, z + .12);
}

function createServerRack(group, mats, x, z) {
  createCabinet(group, mats, x, z);
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const y = .4 + shelf * .34;
    addBox(group, .62, .2, .035, mats.metalDark, x, y, z + .43);
    for (let light = 0; light < 3; light += 1) {
      addSphere(group, .025, light === 1 ? mats.lamp : mats.leaf, x - .22 + light * .18, y, z + .46, [1, 1, .6], 8);
    }
  }
}

function createMailSorter(group, mats, x, z) {
  addBox(group, 1.1, .98, .5, mats.wood, x, .55, z);
  addBox(group, 1.16, .08, .55, mats.trim, x, 1.07, z);
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 2; column += 1) {
      addBox(group, .44, .23, .035, mats.woodDark, x - .25 + column * .5, .38 + row * .27, z + .27);
      addBox(group, .17, .018, .035, mats.paper, x - .25 + column * .5, .42 + row * .27, z + .3);
    }
  }
}

function createArtwork(group, mats, x, z) {
  addBox(group, .9, 1.08, .1, mats.woodDark, x, 1.25, z);
  addBox(group, .75, .91, .04, mats.paper, x, 1.25, z + .07);
  addBox(group, .45, .12, .025, mats.accent, x, 1.35, z + .1);
  addSphere(group, .18, mats.leafLight, x + .08, 1.16, z + .11, [.8, 1.1, .55], 10);
  for (const side of [-1, 1]) {
    addBox(group, .055, .72, .055, mats.woodDark, x + side * .3, .4, z);
  }
}

function createProjector(group, mats, x, z) {
  addBox(group, .9, .12, .58, mats.wood, x, .78, z);
  addBox(group, .34, .26, .35, mats.metal, x, .96, z);
  addBox(group, .17, .16, .035, mats.screen, x, .96, z + .2, { castShadow: false });
  addCylinder(group, .06, .06, .35, mats.metalDark, x - .31, .56, z);
  addCylinder(group, .06, .06, .35, mats.metalDark, x + .31, .56, z);
}

function createCalculatorStation(group, mats, x, z) {
  addBox(group, .86, .12, .58, mats.wood, x, .75, z);
  addBox(group, .4, .52, .12, mats.metalDark, x, 1.02, z - .04);
  addBox(group, .3, .13, .025, mats.screen, x, 1.13, z + .03, { castShadow: false });
  for (let key = 0; key < 9; key += 1) {
    addBox(group, .055, .035, .035, mats.paper, x - .11 + (key % 3) * .11, .96 - Math.floor(key / 3) * .09, z + .04, { castShadow: false });
  }
}

function createEasel(group, mats, x, z) {
  for (const side of [-1, 1]) {
    const leg = addBox(group, .07, 1.48, .07, mats.woodDark, x + side * .31, .78, z);
    leg.rotation.z = side * -.13;
  }
  addBox(group, .66, .72, .09, mats.wood, x, 1.15, z - .03);
  addBox(group, .54, .58, .035, mats.paper, x, 1.15, z + .035);
  addSphere(group, .15, mats.accent, x, 1.14, z + .07, [.9, .95, .45], 10);
  addBox(group, .5, .08, .12, mats.wood, x, .7, z + .02);
}

function createGlobe(group, mats, x, z) {
  addCylinder(group, .18, .23, .1, mats.woodDark, x, .1, z);
  addCylinder(group, .055, .07, .42, mats.metal, x, .35, z);
  addSphere(group, .36, mats.leaf, x, .76, z, [1, 1, 1], 16);
  const longitude = addMesh(group, new THREE.TorusGeometry(.36, .018, 6, 24), mats.accent, { x, y: .76, z });
  longitude.rotation.x = Math.PI / 2;
  const latitude = addMesh(group, new THREE.TorusGeometry(.3, .012, 6, 24), mats.accent, { x, y: .76, z });
  latitude.rotation.y = Math.PI / 2;
}

function createTrophy(group, mats, x, z) {
  addBox(group, .48, .1, .38, mats.woodDark, x, .08, z);
  addCylinder(group, .13, .09, .2, mats.accent, x, .22, z);
  addMesh(group, new THREE.ConeGeometry(.25, .48, 12, 1, true), mats.accent, { x, y: .55, z });
  for (const side of [-1, 1]) {
    const handle = addMesh(group, new THREE.TorusGeometry(.13, .035, 6, 16), mats.accent, { x: x + side * .25, y: .53, z });
    handle.rotation.y = Math.PI / 2;
  }
}

function createSecurityCamera(group, mats, x, z) {
  addBox(group, .75, .12, .58, mats.wood, x, .78, z);
  addCylinder(group, .045, .055, .48, mats.metalDark, x, 1.08, z);
  addBox(group, .38, .2, .22, mats.metal, x, 1.34, z);
  addCylinder(group, .095, .095, .055, mats.screen, x, 1.34, z + .13);
  addSphere(group, .035, mats.lamp, x - .12, 1.34, z + .15, [1, 1, .7], 8);
}

function createLabEquipment(group, mats, x, z) {
  addBox(group, .88, .12, .62, mats.wood, x, .76, z);
  addCylinder(group, .04, .055, .28, mats.metal, x - .25, .96, z);
  addSphere(group, .14, mats.screen, x - .25, 1.15, z, [.8, 1, .8], 12);
  addCylinder(group, .14, .1, .18, mats.leafLight, x + .2, .91, z);
  addCylinder(group, .04, .04, .16, mats.metal, x + .2, 1.08, z);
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
    case "🛋️":
      createCouch(group, mats, position.x, position.z);
      break;
    case "☕":
      createCoffeeStation(group, mats, position.x, position.z);
      break;
    case "🖧":
      createServerRack(group, mats, position.x, position.z);
      break;
    case "📬":
      createMailSorter(group, mats, position.x, position.z);
      break;
    case "🖼️":
      createArtwork(group, mats, position.x, position.z);
      break;
    case "📽️":
      createProjector(group, mats, position.x, position.z);
      break;
    case "🧮":
      createCalculatorStation(group, mats, position.x, position.z);
      break;
    case "🖌️":
      createEasel(group, mats, position.x, position.z);
      break;
    case "🌍":
      createGlobe(group, mats, position.x, position.z);
      break;
    case "🏆":
      createTrophy(group, mats, position.x, position.z);
      break;
    case "📹":
      createSecurityCamera(group, mats, position.x, position.z);
      break;
    case "🧪":
      createLabEquipment(group, mats, position.x, position.z);
      break;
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

function createKeepsakeObject(group, x, z, index, style, mats) {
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
  const gleam = material(0xffedc4, .2, .6);
  if (style === "cup") {
    addCylinder(artifact, .15, .12, .27, artifactMaterial, 0, .04, 0);
    addMesh(artifact, new THREE.TorusGeometry(.085, .025, 6, 14), artifactMaterial, { x: .15, y: .04, z: 0 });
  } else if (style === "calculator") {
    addBox(artifact, .37, .1, .29, artifactMaterial, 0, 0, 0);
    addBox(artifact, .24, .035, .07, mats.screen, 0, .07, -.07, { castShadow: false });
    for (let key = 0; key < 6; key += 1) {
      addBox(artifact, .045, .025, .04, gleam, -.1 + (key % 3) * .1, .07, .015 + Math.floor(key / 3) * .075, { castShadow: false });
    }
  } else if (style === "orb") {
    addSphere(artifact, .23, artifactMaterial, 0, .02, 0, [1, .88, 1], 12);
  } else if (style === "stamp") {
    addCylinder(artifact, .15, .14, .09, artifactMaterial, 0, -.05, 0);
    addCylinder(artifact, .055, .07, .2, mats.woodDark, 0, .09, 0);
    addSphere(artifact, .08, mats.wood, 0, .2, 0, [1, .8, 1], 10);
  } else if (style === "ring") {
    const ring = addMesh(artifact, new THREE.TorusGeometry(.18, .045, 8, 20), artifactMaterial, { x: 0, y: 0, z: 0 });
    ring.rotation.x = Math.PI / 2;
    addSphere(artifact, .075, gleam, 0, .16, 0, [1, .8, 1], 10);
  } else if (style === "card") {
    addBox(artifact, .4, .045, .29, artifactMaterial, 0, 0, 0);
    addBox(artifact, .22, .025, .035, mats.paper, 0, .03, -.07, { castShadow: false });
    addBox(artifact, .27, .02, .025, mats.accent, 0, .03, .02, { castShadow: false });
  } else if (style === "origami") {
    addMesh(artifact, new THREE.ConeGeometry(.23, .3, 4), artifactMaterial, { x: 0, y: .03, z: 0 });
    addBox(artifact, .2, .025, .1, mats.paper, .12, -.08, .02);
  } else if (style === "flower") {
    addCylinder(artifact, .025, .03, .24, mats.leaf, 0, -.08, 0);
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = petal * Math.PI * 2 / 5;
      addSphere(artifact, .09, artifactMaterial, Math.cos(angle) * .09, .12 + Math.sin(angle) * .09, 0, [.8, 1, .65], 8);
    }
    addSphere(artifact, .06, gleam, 0, .12, 0, [1, .8, .7], 8);
  } else if (style === "globe") {
    addCylinder(artifact, .1, .12, .07, mats.woodDark, 0, -.15, 0);
    addCylinder(artifact, .035, .04, .16, mats.metal, 0, -.04, 0);
    addSphere(artifact, .19, artifactMaterial, 0, .12, 0, [1, 1, 1], 12);
  } else if (style === "trophy") {
    addCylinder(artifact, .08, .06, .12, mats.woodDark, 0, -.1, 0);
    addMesh(artifact, new THREE.ConeGeometry(.16, .25, 10, 1, true), artifactMaterial, { x: 0, y: .08, z: 0 });
    for (const side of [-1, 1]) {
      const handle = addMesh(artifact, new THREE.TorusGeometry(.08, .02, 6, 12), artifactMaterial, { x: side * .14, y: .1, z: 0 });
      handle.rotation.y = Math.PI / 2;
    }
  } else if (style === "gavel") {
    addCylinder(artifact, .035, .035, .34, artifactMaterial, 0, 0, 0);
    addBox(artifact, .28, .12, .12, mats.wood, 0, .13, 0);
    addBox(artifact, .26, .035, .22, mats.woodDark, 0, -.19, 0);
  } else if (style === "pen" || style === "tech" || style === "key") {
    addCylinder(artifact, .035, .035, .36, artifactMaterial, 0, 0, 0);
    addMesh(artifact, new THREE.ConeGeometry(.045, .1, 8), mats.metal, { x: 0, y: -.22, z: 0 });
    addBox(artifact, .025, .16, .035, gleam, .05, .06, 0);
  } else if (style === "glove") {
    addSphere(artifact, .14, artifactMaterial, 0, -.02, 0, [.9, 1.1, .52], 10);
    for (let finger = 0; finger < 4; finger += 1) {
      addBox(artifact, .055, .16, .055, artifactMaterial, -.09 + finger * .06, .16, 0);
    }
  } else if (style === "microscope") {
    addBox(artifact, .3, .045, .2, mats.metalDark, 0, -.13, 0);
    addCylinder(artifact, .025, .03, .3, artifactMaterial, 0, .03, 0);
    addCylinder(artifact, .08, .08, .08, mats.metal, 0, .2, 0);
    addBox(artifact, .06, .25, .06, artifactMaterial, .09, .03, 0);
    addCylinder(artifact, .025, .03, .12, mats.metal, .13, -.09, 0);
  } else {
    addMesh(artifact, new THREE.DodecahedronGeometry(.21, 0), artifactMaterial, { x: 0, y: 0, z: 0 });
    const ring = addMesh(artifact, new THREE.TorusGeometry(.28, .025, 6, 24), artifactMaterial, { x: 0, y: 0, z: 0 });
    ring.rotation.x = Math.PI / 2;
  }
  return artifact;
}

function createItemObject(group, item, index, mats, design) {
  const position = gridToWorld(item.x, item.y);
  const object = item.type === "key"
    ? createKeyObject(group, mats, position.x, position.z)
    : item.type === "clue"
      ? createClueObject(group, mats, position.x, position.z)
      : createKeepsakeObject(group, position.x, position.z, index, design.artifactStyle, mats);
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
  const design = getRoomDesign(level, levelIndex);
  const palette = PALETTES[design.paletteIndex];
  const group = new THREE.Group();
  const mats = createMaterialSet(palette);
  const plants = [];

  addFloor(group, mats, design);
  addWalls(group, mats, design);
  design.furniture.forEach((furniture) => {
    const plant = createFurniture(group, mats, furniture);
    if (plant) plants.push(plant);
  });
  const door = createExitDoor(group, mats);
  const itemObjects = items.map((item, index) => createItemObject(group, item, index, mats, design));
  const actor = createPlayer(mats, player);
  group.add(actor.root);

  const pointLight = new THREE.PointLight(palette.light, 9, 10, 2);
  pointLight.position.set(-.75, 2.8, -4.5);
  group.add(pointLight);

  const world = { group, actor, door, itemObjects, plants, palette, level, levelIndex, design };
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
