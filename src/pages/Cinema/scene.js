import * as THREE from 'three';

/*
 * The 3D sets for the cinema: the lobby with one door per channel, and the screening room.
 * Kept apart from the React page so Cinema.js stays about what's on screen.
 */

export const SCREEN_W = 16;
export const SCREEN_H = 9;
export const SCREEN_POS = new THREE.Vector3(0, 7.5, -5.08);

const velvet = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0 });

/** Crop a picture or video to fill the 16:9 screen without stretching it. */
export function coverFit(tex, w, h) {
  const screen = SCREEN_W / SCREEN_H;
  const img = w / h;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (img > screen) {
    tex.repeat.set(screen / img, 1);
    tex.offset.set((1 - screen / img) / 2, 0);
  } else {
    tex.repeat.set(1, img / screen);
    tex.offset.set(0, 1 - img / screen); // keep the top of tall pages
  }
}

/** Fit a picture inside the screen (letterboxed), for title cards drawn at the screen's own size. */
export function fullFit(tex) {
  tex.repeat.set(1, 1);
  tex.offset.set(0, 0);
}

/* ======================================================================
   THE SCREENING ROOM
   ====================================================================== */
export function buildRoom() {
  const room = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 50), new THREE.MeshStandardMaterial({ color: 0x1a0c0e, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 8);
  room.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x140a0b, roughness: 1 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), wallMat);
  back.position.set(0, 8, -6);
  room.add(back);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffb27a });
  const lampLights = [];
  [-1, 1].forEach((side) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(50, 16), wallMat);
    w.rotation.y = (-side * Math.PI) / 2;
    w.position.set(side * 16, 8, 8);
    room.add(w);
    for (let i = 0; i < 4; i += 1) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), lampMat);
      lamp.position.set(side * 15.8, 5, 4 + i * 6);
      room.add(lamp);
    }
    // one soft light per wall instead of one per lamp: far lighter to draw
    const glow = new THREE.PointLight(0xff8a4a, 6, 26, 1.4);
    glow.position.set(side * 14.5, 5, 13);
    room.add(glow);
    lampLights.push(glow);
  });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 50), wallMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, 16, 8);
  room.add(ceil);

  const stage = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 3), new THREE.MeshStandardMaterial({ color: 0x241416, roughness: 0.9 }));
  stage.position.set(0, 0.6, -4.2);
  room.add(stage);

  const curtainMat = velvet(0x7a0d14);
  const fold = new THREE.CylinderGeometry(0.42, 0.42, 14, 10, 1, true);
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 9; i += 1) {
      const f = new THREE.Mesh(fold, curtainMat);
      f.position.set(side * (SCREEN_W / 2 + 0.9 + i * 0.62), 7.6, -5 + (i % 2) * 0.18);
      room.add(f);
    }
  });
  const pelmet = new THREE.Mesh(new THREE.BoxGeometry(SCREEN_W + 14, 1.6, 0.8), curtainMat);
  pelmet.position.set(0, 14.4, -4.8);
  room.add(pelmet);

  // the main curtains: closed over the screen when you walk in, they draw apart to start the show
  const drapes = [-1, 1].map((side) => {
    const half = new THREE.Group();
    for (let i = 0; i < 12; i += 1) {
      const f = new THREE.Mesh(fold, curtainMat);
      f.position.set(side * (0.35 + i * 0.7), 7.6, -4.55 + (i % 2) * 0.16);
      half.add(f);
    }
    room.add(half);
    return { half, side };
  });

  const seatGeo = new THREE.BoxGeometry(0.9, 0.5, 0.85);
  const backGeo = new THREE.BoxGeometry(0.9, 1.1, 0.18);
  const rows = 7;
  const perRow = 14;
  const seats = new THREE.InstancedMesh(seatGeo, velvet(0x8e1018), rows * perRow);
  const backs = new THREE.InstancedMesh(backGeo, velvet(0x6a0b12), rows * perRow);
  const m = new THREE.Matrix4();
  let n = 0;
  for (let r = 0; r < rows; r += 1) {
    const z = 3 + r * 2.2;
    const y = 0.55 + r * 0.45;
    for (let c = 0; c < perRow; c += 1) {
      const x = (c - (perRow - 1) / 2) * 1.15 + (c >= perRow / 2 ? 0.9 : -0.9);
      m.makeTranslation(x, y, z);
      seats.setMatrixAt(n, m);
      m.makeTranslation(x, y + 0.65, z + 0.42);
      backs.setMatrixAt(n, m);
      n += 1;
    }
    const step = new THREE.Mesh(new THREE.BoxGeometry(30, 0.45 * (r + 1), 2.2), new THREE.MeshStandardMaterial({ color: 0x1a0c0e, roughness: 1 }));
    step.position.set(0, (0.45 * (r + 1)) / 2, z + 0.3);
    room.add(step);
  }
  room.add(seats, backs);

  // projector beam + dust, narrow at the booth, wide at the screen
  const from = new THREE.Vector3(0, 9.5, 22);
  const to = new THREE.Vector3(0, 7.5, -5);
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(5.8, from.distanceTo(to), 32, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfff0d8, transparent: true, opacity: 0.03, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  cone.position.copy(from).lerp(to, 0.5);
  cone.lookAt(to);
  cone.rotateX(Math.PI / 2);
  room.add(cone);
  const count = 260;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const t = Math.random();
    const p = from.clone().lerp(to, t);
    const rr = 5.8 * t * Math.sqrt(Math.random());
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = p.x + Math.cos(a) * rr;
    pos[i * 3 + 1] = p.y + Math.sin(a) * rr;
    pos[i * 3 + 2] = p.z;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe6c4, size: 0.05, transparent: true, opacity: 0.5, depthWrite: false }));
  room.add(dust);

  // the screen
  const frame = new THREE.Mesh(new THREE.BoxGeometry(SCREEN_W + 0.6, SCREEN_H + 0.6, 0.2), new THREE.MeshStandardMaterial({ color: 0x050303 }));
  frame.position.set(0, 7.5, -5.2);
  room.add(frame);
  const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), screenMat);
  screen.position.copy(SCREEN_POS);
  room.add(screen);

  const screenLight = new THREE.PointLight(0xf3e6d6, 30, 30, 1.6);
  screenLight.position.set(0, 7, -2);
  room.add(screenLight);

  const house = new THREE.AmbientLight(0xffd9b8, 0);
  room.add(house);

  return {
    group: room,
    /** 0 = curtains shut and house lights up, 1 = curtains open and the room dark */
    setShow(k) {
      drapes.forEach(({ half, side }) => {
        half.position.x = side * k * 9.5;
        half.scale.x = 1 - k * 0.35; // the fabric bunches up as it's pulled aside
      });
      house.intensity = (1 - k) * 1.6;
    },
    screenMat,
    screenLight,
    dust,
    /** each channel tints the room's wall lamps with its own colour */
    tint(color) {
      lampMat.color.set(color);
      lampLights.forEach((l) => l.color.set(color));
    },
  };
}

/* ======================================================================
   THE LOBBY: a round hall with one door per channel
   ====================================================================== */
function signTexture({ ch, name, room, note, color, open }) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#120a0b';
  g.fillRect(0, 0, c.width, c.height);
  // marquee bulbs around the edge
  for (let x = 24; x < c.width; x += 44) {
    [18, c.height - 18].forEach((y) => {
      g.beginPath();
      g.arc(x, y, 7, 0, Math.PI * 2);
      g.fillStyle = open ? '#ffd9a0' : '#5a4a46';
      g.fill();
    });
  }
  g.textAlign = 'center';
  g.fillStyle = open ? color : '#8a7a72';
  g.font = '800 48px "Archivo Variable", Arial, sans-serif';
  g.fillText(`${ch} · ${room.toUpperCase()}`, c.width / 2, 110);
  g.fillStyle = open ? '#efe6d6' : '#8a7a72';
  g.font = 'italic 700 96px "Bodoni Moda", Didot, serif';
  g.fillText(name, c.width / 2, 220, c.width - 80);
  g.font = '40px "Archivo Variable", Arial, sans-serif';
  g.fillStyle = open ? color : '#6a5a56';
  g.fillText(note, c.width / 2, 300);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildLobby(rooms) {
  const lobby = new THREE.Group();
  const R = 15;

  const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 2, 64), new THREE.MeshStandardMaterial({ color: 0x1a0c0e, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  lobby.add(floor);
  // a red carpet circle in the middle, where you stand
  const carpet = new THREE.Mesh(new THREE.CircleGeometry(6, 64), velvet(0x6a0b12));
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.y = 0.01;
  lobby.add(carpet);
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.5, R + 0.5, 14, 64, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x1c1012, roughness: 1, side: THREE.BackSide })
  );
  wall.position.y = 7;
  lobby.add(wall);
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(R + 1, 64), new THREE.MeshStandardMaterial({ color: 0x120809, roughness: 1 }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = 14;
  lobby.add(ceil);
  // chandelier: a ring of warm bulbs
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), bulbMat);
    b.position.set(Math.cos(a) * 2.4, 11.5, Math.sin(a) * 2.4);
    lobby.add(b);
  }
  const chand = new THREE.PointLight(0xffc890, 60, 30, 1.6);
  chand.position.set(0, 11, 0);
  lobby.add(chand);
  lobby.add(new THREE.HemisphereLight(0x5a2a2c, 0x120808, 0.6));

  // doors on an arc in front of you
  const doors = [];
  const span = Math.PI * 1.25;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.4, metalness: 0.6 });
  rooms.forEach((r, i) => {
    const a = -span / 2 + (span * i) / Math.max(1, rooms.length - 1);
    const x = Math.sin(a) * R;
    const z = -Math.cos(a) * R;
    const door = new THREE.Group();
    door.position.set(x, 0, z);
    door.lookAt(0, 0, 0);

    const fr = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.6, 0.4), frameMat);
    fr.position.y = 2.8;
    door.add(fr);
    const leafMat = new THREE.MeshStandardMaterial({
      color: r.open ? 0x8e1018 : 0x3a2224,
      roughness: 0.7,
      emissive: new THREE.Color(r.color),
      emissiveIntensity: 0,
    });
    const leaves = [-1, 1].map((side) => {
      const hinge = new THREE.Group();
      hinge.position.set(side * 1.55, 0, 0.25);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.55, 5.1, 0.12), leafMat);
      leaf.position.set(-side * 0.775, 2.6, 0);
      hinge.add(leaf);
      // round porthole window
      const win = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), new THREE.MeshBasicMaterial({ color: r.open ? 0xffe2b8 : 0x2a1a1c }));
      win.position.set(-side * 0.775, 3.6, 0.07);
      hinge.add(win);
      door.add(hinge);
      return hinge;
    });

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.65), new THREE.MeshBasicMaterial({ map: signTexture(r), transparent: false }));
    sign.position.set(0, 6.6, 0.25);
    door.add(sign);

    // a row of bulbs over the sign that chase each other when the room is open
    const bulbs = [];
    for (let k = 0; k < 14; k += 1) {
      const bm = new THREE.MeshBasicMaterial({ color: r.open ? 0xffd9a0 : 0x3a2a26 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bm);
      bulb.position.set(-2.1 + k * (4.2 / 13), 7.6, 0.3);
      door.add(bulb);
      bulbs.push(bm);
    }

    // only open rooms get a light over the door (a switched-off light still costs to draw)
    let light = null;
    if (r.open) {
      light = new THREE.PointLight(new THREE.Color(r.color), 6, 7, 2);
      light.position.set(0, 6, 2);
      door.add(light);
    }

    // invisible hit box so the whole doorway is clickable
    const hit = new THREE.Mesh(new THREE.BoxGeometry(4.4, 8.4, 1), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 4.2;
    hit.userData.slug = r.slug;
    door.add(hit);

    lobby.add(door);
    doors.push({ ...r, group: door, leaves, leafMat, light, hit, bulbs, angle: a, opening: 0 });
  });

  return { group: lobby, doors };
}
