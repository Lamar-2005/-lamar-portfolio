import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import * as THREE from 'three';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { XRControllerModelFactory } from 'three/examples/jsm/webxr/XRControllerModelFactory.js';
import { useProjects, useCategories, mediaUrl, channelOf, yearOf } from '../../lib/projects';
import { supabase } from '../../lib/supabase';
import { isSoundOn, playChangeover, playCurtain, playDoor, playLeaderBeep, playSlideClick, setSoundOn, startLobbyHum, startProjector } from '../../lib/sound';
import { networkOf } from '../Categories/networks';
import { buildLobby, buildRoom, coverFit, fullFit } from './scene';
import { briefCard, creditsCard, fontsReady, titleCard } from './cards';
import './Cinema.css';

/*
 * The 3D cinema.
 *   Lobby  (/cinema)                    a round hall with a door for every channel
 *   Room   (/cinema?room=ui-ux-design)  that channel's screening room, its projects on the big screen
 *   Film   (/cinema?room=…&film=slug)   one project played on the screen: title card, brief,
 *                                       every frame and recording, credits; 3D models stand on the stage
 * The 2D pages stay as they are; this is the same content, in a room.
 */

const SEATS = {
  lobby: { pos: new THREE.Vector3(0, 3.2, 2), yaw: 0, pitch: 0.12 },
  room: { pos: new THREE.Vector3(0.6, 3.1, 10.4), yaw: 0, pitch: 0.08 },
  film: { pos: new THREE.Vector3(0, 3.6, 5.2), yaw: 0, pitch: 0.18 },
};

/** All media of one project, for its film. */
function useMedia(projectId) {
  const [media, setMedia] = useState(null);
  useEffect(() => {
    setMedia(null);
    if (!supabase || !projectId) return undefined;
    let alive = true;
    supabase
      .from('project_media')
      .select('id, storage_path, kind, caption, is_cover, sort_order')
      .eq('project_id', projectId)
      .order('sort_order')
      .then(({ data }) => alive && setMedia(data || []));
    return () => {
      alive = false;
    };
  }, [projectId]);
  return media;
}

/** The first recording of every project, to play in the room. */
function useFirstVideos() {
  const [videos, setVideos] = useState({});
  useEffect(() => {
    if (!supabase) return undefined;
    let alive = true;
    supabase
      .from('project_media')
      .select('project_id, storage_path, sort_order')
      .eq('kind', 'video')
      .order('sort_order')
      .then(({ data }) => {
        if (!alive || !data) return;
        const map = {};
        data.forEach((m) => {
          // YouTube links can't be drawn onto the 3D screen, so those projects show their cover instead
          if (!map[m.project_id] && !/youtu/.test(m.storage_path)) map[m.project_id] = mediaUrl(m.storage_path);
        });
        setVideos(map);
      });
    return () => {
      alive = false;
    };
  }, []);
  return videos;
}

const disposeTree = (root) =>
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material)
      [].concat(o.material).forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
  });

export default function Cinema() {
  const mount = useRef(null);
  const T = useRef({}); // everything three.js, kept out of React state
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const roomSlug = params.get('room');
  const filmSlug = params.get('film');
  const mode = filmSlug ? 'film' : roomSlug ? 'room' : 'lobby';

  const { data: projects, status } = useProjects();
  const { data: categories } = useCategories();
  const videos = useFirstVideos();
  const [roomIndex, setRoomIndex] = useState(0);
  const [slide, setSlide] = useState(0);
  const [fade, setFade] = useState(true);
  const [hover, setHover] = useState(null);
  const [hint, setHint] = useState(true);
  const [fonts, setFonts] = useState(false);
  // a short welcome before you go in (once per visit), and a menu you can open any time
  const [intro, setIntro] = useState(() => {
    try {
      return !sessionStorage.getItem('cinema-intro');
    } catch (e) {
      return true;
    }
  });
  const [menu, setMenu] = useState(false);
  const [sound, setSound] = useState(isSoundOn());
  const takeSeat = () => {
    setIntro(false);
    try {
      sessionStorage.setItem('cinema-intro', '1');
    } catch (e) {
      /* private mode: show it again next time, that's fine */
    }
  };

  /* ---------- what's playing where ---------- */
  const rooms = useMemo(
    () =>
      (categories || []).map((c) => {
        const net = networkOf(c.slug);
        const count = (projects || []).filter((p) => p.category?.slug === c.slug).length;
        return {
          slug: c.slug,
          name: c.name,
          ch: channelOf(c),
          room: net.room,
          color: net.color,
          open: count > 0,
          count,
          note: count ? `NOW SHOWING · ${count} ${count === 1 ? 'FILM' : 'FILMS'}` : 'COMING SOON',
        };
      }),
    [categories, projects]
  );
  const room = rooms.find((r) => r.slug === roomSlug);
  const films = useMemo(() => (projects || []).filter((p) => p.category?.slug === roomSlug), [projects, roomSlug]);
  const current = films[Math.min(roomIndex, Math.max(0, films.length - 1))];
  const film = (projects || []).find((p) => p.slug === filmSlug);
  const filmMedia = useMedia(film?.id);

  useEffect(() => {
    document.title = film ? `${film.title} · The cinema` : room ? `${room.room} · The cinema` : 'The cinema · Lamar';
  }, [film, room]);
  useEffect(() => {
    fontsReady().then(() => setFonts(true));
  }, []);
  useEffect(() => {
    setRoomIndex(0);
  }, [roomSlug]);
  useEffect(() => {
    setSlide(0);
  }, [filmSlug]);

  /* ---------- the film's reel: title card, brief, frames, credits ---------- */
  const reel = useMemo(() => {
    if (!film || !filmMedia || !fonts) return [];
    const color = networkOf(film.category?.slug).color;
    const info = { ...film, channel: channelOf(film.category), year: yearOf(film.project_date) };
    const frames = filmMedia
      .filter((m) => m.kind !== 'model' && !/youtu/.test(m.storage_path))
      .sort((a, b) => (b.is_cover ? 1 : 0) - (a.is_cover ? 1 : 0) || a.sort_order - b.sort_order)
      .map((m) => ({ kind: m.kind, src: mediaUrl(m.storage_path), label: m.caption || 'A frame' }));
    return [
      { kind: 'card', make: () => titleCard(info, color), label: 'Title card' },
      { kind: 'card', make: () => briefCard(info, color), label: 'The brief' },
      ...frames,
      { kind: 'card', make: () => creditsCard(info, color), label: 'Credits' },
    ];
  }, [film, filmMedia, fonts]);
  const modelSrc = useMemo(() => {
    const m = (filmMedia || []).find((x) => x.kind === 'model');
    return m ? mediaUrl(m.storage_path) : null;
  }, [filmMedia]);

  /* ---------- set the stage once ---------- */
  useEffect(() => {
    const el = mount.current;
    // lighter on phones and small laptops: no antialiasing on high-density screens, and a capped resolution
    const dense = window.devicePixelRatio > 1.5;
    const renderer = new THREE.WebGLRenderer({ antialias: !dense, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.xr.enabled = true;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070405);
    scene.fog = new THREE.Fog(0x070405, 20, 44);
    scene.add(new THREE.AmbientLight(0x3a1a1c, 0.9));

    const camera = new THREE.PerspectiveCamera(62, el.clientWidth / el.clientHeight, 0.1, 100);
    const rig = new THREE.Group();
    rig.add(camera);
    scene.add(rig);
    const fitLens = () => {
      const aspect = el.clientWidth / el.clientHeight;
      // portrait phones get a wider lens so the whole screen still fits
      camera.fov = aspect < 1 ? Math.min(100, (62 / Math.max(aspect, 0.45)) * 0.7) : 62;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    fitLens();

    const roomSet = buildRoom();
    scene.add(roomSet.group);

    let vrBtn = null;
    if (navigator.xr && navigator.xr.isSessionSupported) {
      navigator.xr
        .isSessionSupported('immersive-vr')
        .then((ok) => {
          if (!ok || !el.parentElement) return;
          vrBtn = VRButton.createButton(renderer);
          vrBtn.classList.add('cin__vr');
          vrBtn.removeAttribute('style');
          el.parentElement.appendChild(vrBtn);
        })
        .catch(() => {});
    }
    document.body.classList.add('in-cinema');

    /* ---------- VR: Meta Quest controllers ----------
       trigger = select (a door, play the film, next frame) · grip = go back
       right stick = snap turn · left stick = previous / next */
    renderer.xr.setReferenceSpaceType('local-floor');
    const xrRay = new THREE.Raycaster();
    const controllerFactory = new XRControllerModelFactory();
    for (let i = 0; i < 2; i += 1) {
      const controller = renderer.xr.getController(i);
      const laser = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -12)]),
        new THREE.LineBasicMaterial({ color: 0xf2a7a0 })
      );
      controller.add(laser);
      controller.addEventListener('select', () => {
        const A = T.current.actions;
        if (!A) return;
        // the floating back button works with controllers and with hand tracking (pinch)
        if (A.mode !== 'lobby' && T.current.exitBtn && T.current.exitBtn.visible) {
          xrRay.setFromXRController(controller);
          if (xrRay.intersectObject(T.current.exitBtn).length) { A.back(); return; }
        }
        if (A.mode === 'lobby') {
          const lobby = T.current.lobby;
          if (!lobby) return;
          xrRay.setFromXRController(controller);
          const hit = xrRay.intersectObjects(lobby.doors.map((d) => d.hit))[0];
          if (hit) A.enterDoor(hit.object.userData.slug);
        } else if (A.mode === 'room') A.openFilm();
        else A.next();
      });
      controller.addEventListener('squeeze', () => {
        const A = T.current.actions;
        if (A) A.back();
      });
      rig.add(controller);
      const grip = renderer.xr.getControllerGrip(i);
      grip.add(controllerFactory.createControllerModel(grip));
      rig.add(grip);
    }
    // in the headset the HTML controls aren't visible, so the same info floats on a panel in front of you
    const panelCanvas = document.createElement('canvas');
    panelCanvas.width = 1024;
    panelCanvas.height = 256;
    const panelTex = new THREE.CanvasTexture(panelCanvas);
    panelTex.colorSpace = THREE.SRGBColorSpace;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: panelTex, transparent: true }));
    panel.position.set(0, 0.95, -1.4);
    panel.rotation.x = -0.35;
    panel.visible = false;
    rig.add(panel);
    const setPanel = (title, hint) => {
      const g = panelCanvas.getContext('2d');
      g.clearRect(0, 0, 1024, 256);
      g.fillStyle = 'rgba(20,12,13,0.88)';
      g.fillRect(0, 0, 1024, 256);
      g.strokeStyle = 'rgba(239,230,214,0.4)';
      g.strokeRect(4, 4, 1016, 248);
      g.textAlign = 'center';
      g.fillStyle = '#efe6d6';
      g.font = 'italic 700 64px "Bodoni Moda", Didot, serif';
      g.fillText(title, 512, 110, 960);
      g.fillStyle = '#f2a7a0';
      g.font = '30px Archivo, Arial, sans-serif';
      g.fillText(hint, 512, 190, 960);
      panelTex.needsUpdate = true;
    };
    // a back button that floats under the panel in rooms and films, so there is always a way out
    const exitCanvas = document.createElement('canvas');
    exitCanvas.width = 640;
    exitCanvas.height = 140;
    const exitTex = new THREE.CanvasTexture(exitCanvas);
    exitTex.colorSpace = THREE.SRGBColorSpace;
    const exitBtn = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.175), new THREE.MeshBasicMaterial({ map: exitTex, transparent: true }));
    exitBtn.position.set(0, 0.68, -1.3);
    exitBtn.rotation.x = -0.55;
    exitBtn.visible = false;
    rig.add(exitBtn);
    T.current.exitBtn = exitBtn;
    const drawExit = (label, hot) => {
      const g = exitCanvas.getContext('2d');
      g.clearRect(0, 0, 640, 140);
      g.fillStyle = hot ? '#f2a7a0' : '#b0121b';
      g.beginPath();
      g.roundRect(6, 6, 628, 128, 64);
      g.fill();
      g.fillStyle = hot ? '#1c1415' : '#efe6d6';
      g.font = '700 46px Archivo, Arial, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(label, 320, 72, 580);
      exitTex.needsUpdate = true;
    };
    const exitRay = new THREE.Raycaster();
    const xrState = { turnCool: 0, stepCool: 0, exitDrawn: '', backHeld: {} };
    renderer.xr.addEventListener('sessionstart', () => {
      T.current.xr = true;
      rig.position.y -= 1.5; // the headset adds your real head height
    });
    renderer.xr.addEventListener('sessionend', () => {
      T.current.xr = false;
      rig.position.y += 1.5;
    });

    // looking around: drag, limited like turning your head in a seat
    const look = { yaw: 0, pitch: 0.1, ty: 0, tp: 0.1, base: 0, range: 1, down: false, x: 0, y: 0, moved: 0 };
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (e) => {
      const lobby = T.current.lobby;
      if (!lobby || !lobby.group.visible) return null;
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(lobby.doors.map((d) => d.hit))[0];
      return hit ? hit.object.userData.slug : null;
    };
    const onDown = (e) => {
      look.down = true;
      look.x = e.clientX;
      look.y = e.clientY;
      look.moved = 0;
      setHint(false);
    };
    const onMove = (e) => {
      if (look.down) {
        look.moved += Math.abs(e.clientX - look.x) + Math.abs(e.clientY - look.y);
        look.ty = THREE.MathUtils.clamp(look.ty - (e.clientX - look.x) * 0.004, look.base - look.range, look.base + look.range);
        look.tp = THREE.MathUtils.clamp(look.tp - (e.clientY - look.y) * 0.004, -0.35, 0.55);
        look.x = e.clientX;
        look.y = e.clientY;
      }
      if (e.target !== renderer.domElement) return;
      const slug = pick(e);
      if (slug !== T.current.hover) {
        T.current.hover = slug;
        setHover(slug);
        el.style.cursor = slug ? 'pointer' : '';
      }
    };
    const onUp = (e) => {
      if (look.down && look.moved < 8) {
        const slug = pick(e);
        if (slug && T.current.enterDoor) T.current.enterDoor(slug);
      }
      look.down = false;
    };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    const onResize = () => {
      fitLens();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const S = T.current;
      // walking: a short glide of the rig, used when stepping up to a door
      if (S.walk) {
        S.walk.t = Math.min(1, S.walk.t + dt / S.walk.dur);
        const k = 1 - (1 - S.walk.t) ** 3;
        rig.position.lerpVectors(S.walk.from, S.walk.to, k);
        look.ty = S.walk.yaw0 + (S.walk.yaw1 - S.walk.yaw0) * k;
        if (S.walk.t >= 1) {
          const done = S.walk.done;
          S.walk = null;
          if (done) done();
        }
      }
      look.yaw += (look.ty - look.yaw) * 0.08;
      look.pitch += (look.tp - look.pitch) * 0.08;
      if (!renderer.xr.isPresenting) camera.rotation.set(look.pitch, look.yaw, 0, 'YXZ');

      roomSet.dust.position.y = Math.sin(t * 0.4) * 0.05;
      roomSet.screenLight.intensity = 28 + Math.sin(t * 23) * 0.6 + (S.flash || 0) * 80;
      if (S.flash) S.flash = Math.max(0, S.flash - 0.04);

      if (S.lobby) {
        S.lobby.doors.forEach((d) => {
          const target = d.slug === S.opening ? 1 : 0;
          d.opening += (target - d.opening) * 0.08;
          d.leaves[0].rotation.y = -d.opening * 1.6;
          d.leaves[1].rotation.y = d.opening * 1.6;
          const glow = d.open && (d.slug === S.hover || d.slug === S.opening) ? 0.35 : 0;
          d.leafMat.emissiveIntensity += (glow - d.leafMat.emissiveIntensity) * 0.15;
        });
      }
      // curtains and house lights
      if (S.showK !== undefined) {
        S.showK += ((S.showTarget || 0) - S.showK) * Math.min(1, dt * 1.6);
        roomSet.setShow(S.showK);
      }
      // marquee bulbs chasing round the open doors
      if (S.lobby && S.lobby.group.visible) {
        const step = Math.floor(t * 7);
        S.lobby.doors.forEach((d) => {
          if (!d.open) return;
          d.bulbs.forEach((bm, k) => bm.color.setHex((k + step) % 3 === 0 ? 0xfff4d8 : 0x8a5a2a));
        });
      }
      // VR thumbsticks
      panel.visible = renderer.xr.isPresenting;
      if (!renderer.xr.isPresenting) exitBtn.visible = false;
      if (renderer.xr.isPresenting) {
        const session = renderer.xr.getSession();
        xrState.turnCool -= dt;
        xrState.stepCool -= dt;
        (session ? session.inputSources : []).forEach((src) => {
          if (!src.gamepad) return;
          const ax = src.gamepad.axes.length >= 4 ? src.gamepad.axes[2] : src.gamepad.axes[0] || 0;
          if (src.handedness === 'right' && Math.abs(ax) > 0.7 && xrState.turnCool <= 0) {
            rig.rotation.y -= Math.sign(ax) * (Math.PI / 6);
            xrState.turnCool = 0.3;
          }
          if (src.handedness === 'left' && Math.abs(ax) > 0.7 && xrState.stepCool <= 0 && S.actions) {
            S.actions.step(Math.sign(ax));
            xrState.stepCool = 0.45;
          }
        });
        // back: B (right) or Y (left), and the floating button
        const A = S.actions;
        (session ? session.inputSources : []).forEach((src) => {
          if (!src.gamepad || !A) return;
          const b = src.gamepad.buttons[5];
          const held = !!(b && b.pressed);
          if (held && !xrState.backHeld[src.handedness]) A.back();
          xrState.backHeld[src.handedness] = held;
        });
        exitBtn.visible = !!A && A.mode !== 'lobby';
        if (exitBtn.visible) {
          let hot = false;
          for (let i = 0; i < 2; i += 1) {
            const c = renderer.xr.getController(i);
            exitRay.setFromXRController(c);
            if (exitRay.intersectObject(exitBtn).length) hot = true;
          }
          const label = A.mode === 'film' ? '\u2190  Back to the room' : '\u2190  Back to the lobby';
          const key = label + hot;
          if (key !== xrState.exitDrawn) {
            xrState.exitDrawn = key;
            drawExit(label, hot);
          }
        }
        if (S.panelText !== S.panelDrawn) {
          S.panelDrawn = S.panelText;
          setPanel(...(S.panelText || ['', '']));
        }
      }
      if (S.model) S.model.rotation.y += dt * 0.5;
      if (S.mixer) S.mixer.update(dt);
      renderer.render(scene, camera);
    });

    T.current = { ...T.current, renderer, scene, camera, rig, look, roomSet, textures: new Map(), flash: 0 };

    return () => {
      renderer.setAnimationLoop(null);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      if (vrBtn) vrBtn.remove();
      document.body.classList.remove('in-cinema');
      const S = T.current;
      S.textures.forEach((tx) => tx.dispose());
      if (S.video) {
        S.video.pause();
        S.video.src = '';
      }
      disposeTree(scene);
      renderer.dispose();
      el.removeChild(renderer.domElement);
      T.current = {};
    };
  }, []);

  /* ---------- the lobby, once we know the channels ---------- */
  const roomsKey = rooms.map((r) => `${r.slug}:${r.count}`).join('|');
  useEffect(() => {
    const S = T.current;
    if (!S.scene || !rooms.length) return undefined;
    const lobby = buildLobby(rooms);
    S.scene.add(lobby.group);
    S.lobby = lobby;
    lobby.group.visible = !S.roomSet.group.visible;
    return () => {
      if (S.scene) S.scene.remove(lobby.group);
      disposeTree(lobby.group);
      if (S.lobby === lobby) S.lobby = null;
    };
    // the lobby only needs rebuilding when the list of channels changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomsKey]);

  /* ---------- moving between lobby, room and film ---------- */
  useEffect(() => {
    const S = T.current;
    if (!S.rig) return undefined;
    setFade(true);
    const id = setTimeout(() => {
      const seat = SEATS[mode];
      S.rig.position.copy(seat.pos);
      S.look.base = seat.yaw;
      S.look.range = mode === 'lobby' ? 1.25 : 1;
      S.look.ty = seat.yaw;
      S.look.yaw = seat.yaw;
      S.look.tp = seat.pitch;
      S.look.pitch = seat.pitch;
      S.opening = null;
      if (S.xr) S.rig.position.y -= 1.5;
      // walking into a room: curtains shut, house lights up, then the show starts
      const fromLobby = S.lastMode !== 'room' && S.lastMode !== 'film';
      if (mode === 'room' && fromLobby) {
        S.showK = 0;
        S.showTarget = 0;
        clearTimeout(S.curtainTimer);
        S.curtainTimer = setTimeout(() => {
          S.showTarget = 1;
          playCurtain();
        }, 900);
      } else if (mode !== 'lobby') {
        S.showK = S.showK === undefined ? 1 : S.showK;
        S.showTarget = 1;
      }
      S.lastMode = mode;
      S.roomSet.group.visible = mode !== 'lobby';
      if (S.lobby) S.lobby.group.visible = mode === 'lobby';
      if (room) S.roomSet.tint(room.color);
      setFade(false);
    }, 280);
    return () => clearTimeout(id);
  }, [mode, room]);

  // the lobby murmurs, the projector runs inside the rooms
  const inside = mode !== 'lobby';
  useEffect(() => {
    if (intro) return undefined;
    const stop = inside ? startProjector() : startLobbyHum();
    return () => stop && stop();
  }, [inside, intro, sound]);

  const enterDoor = useCallback(
    (slug) => {
      const S = T.current;
      const door = rooms.find((r) => r.slug === slug);
      const d = S.lobby && S.lobby.doors.find((x) => x.slug === slug);
      if (!door || !door.open || !d || S.walk) return;
      playDoor();
      S.opening = slug;
      // turn to the door and walk up to it, then go through
      const to = d.group.position.clone().multiplyScalar(0.72);
      to.y = 3.2;
      S.walk = {
        t: 0,
        dur: 1.1,
        from: S.rig.position.clone(),
        to,
        yaw0: S.look.yaw,
        yaw1: -d.angle,
        done: () => {
          playLeaderBeep();
          setParams({ room: slug });
        },
      };
    },
    [rooms, setParams]
  );
  useEffect(() => {
    T.current.enterDoor = enterDoor;
  }, [enterDoor]);

  /* ---------- what's on the big screen ---------- */
  const show = useCallback((item) => {
    const S = T.current;
    if (!S.roomSet || !item) return;
    const mat = S.roomSet.screenMat;
    S.flash = 1;
    if (S.video) {
      S.video.pause();
      S.video = null;
    }
    const apply = (tex) => {
      mat.map = tex;
      mat.needsUpdate = true;
    };
    if (item.kind === 'card') {
      const tex = item.make();
      fullFit(tex);
      S.textures.set(`card-${S.textures.size}`, tex);
      apply(tex);
      return;
    }
    if (item.kind === 'video') {
      const v = document.createElement('video');
      v.crossOrigin = 'anonymous'; // before src, so the video can be drawn onto the 3D screen
      v.src = item.src;
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.play().catch(() => {});
      const tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.SRGBColorSpace;
      v.addEventListener('loadedmetadata', () => coverFit(tex, v.videoWidth, v.videoHeight));
      S.video = v;
      apply(tex);
      return;
    }
    if (S.textures.has(item.src)) {
      apply(S.textures.get(item.src));
      return;
    }
    new THREE.TextureLoader().load(item.src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      coverFit(tex, tex.image.width, tex.image.height);
      S.textures.set(item.src, tex);
      apply(tex);
    });
  }, []);

  useEffect(() => {
    if (mode === 'room' && current) {
      show(videos[current.id] ? { kind: 'video', src: videos[current.id] } : { kind: 'image', src: mediaUrl(current.thumbnail_path) });
    }
  }, [mode, current, videos, show]);

  useEffect(() => {
    if (mode === 'film' && reel.length) show(reel[Math.min(slide, reel.length - 1)]);
  }, [mode, reel, slide, show]);

  /* ---------- a 3D model stands on the stage while its film plays ---------- */
  useEffect(() => {
    const S = T.current;
    if (mode !== 'film' || !modelSrc || !S.scene) return undefined;
    let alive = true;
    let root = null;
    let spot = null;
    new GLTFLoader().load(modelSrc, (gltf) => {
      if (!alive) return;
      root = new THREE.Group();
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = 4 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(scale);
      const c = box.getCenter(new THREE.Vector3()).multiplyScalar(scale);
      model.position.set(-c.x, -box.min.y * scale, -c.z);
      root.add(model);
      root.position.set(-5.8, 2.2, -0.8); // beside the screen, clear of the controls
      spot = new THREE.SpotLight(0xfff1e0, 60, 14, 0.5, 0.6);
      spot.position.set(-4, 9, 3);
      spot.target = root;
      S.scene.add(root, spot);
      S.model = root;
      if (gltf.animations.length) {
        S.mixer = new THREE.AnimationMixer(model);
        gltf.animations.forEach((clip) => S.mixer.clipAction(clip).play());
      }
    });
    return () => {
      alive = false;
      if (root && S.scene) {
        S.scene.remove(root, spot);
        disposeTree(root);
      }
      S.model = null;
      S.mixer = null;
    };
  }, [mode, modelSrc]);

  /* ---------- controls ---------- */
  const stepFilm = useCallback(
    (d) => {
      if (films.length < 2) return;
      playChangeover();
      setRoomIndex((i) => (i + d + films.length) % films.length);
    },
    [films.length]
  );
  const stepSlide = useCallback(
    (d) => {
      if (!reel.length) return;
      playSlideClick();
      setSlide((i) => Math.min(reel.length - 1, Math.max(0, i + d)));
    },
    [reel.length]
  );
  const openFilm = () => current && setParams({ room: roomSlug, film: current.slug });
  const toLobby = () => setParams({});
  const toRoom = () => setParams({ room: roomSlug || film?.category?.slug || '' });

  // the same controls for the headset, and the words on its floating panel
  T.current.actions = {
    mode,
    enterDoor,
    openFilm,
    next: () => stepSlide(1),
    step: (d) => (mode === 'film' ? stepSlide(d) : mode === 'room' ? stepFilm(d) : null),
    back: () => (mode === 'film' ? toRoom() : mode === 'room' ? toLobby() : null),
  };
  T.current.panelText =
    mode === 'lobby'
      ? ['The lobby', 'Point at a door and pull the trigger to go in']
      : mode === 'room'
        ? [current ? current.title : 'Nothing playing yet', 'Trigger: play · Left stick: next film · B or grip: back to the lobby']
        : [film ? film.title : '', 'Trigger: next frame · Left stick: back / next · B or grip: back to the room'];

  useEffect(() => {
    const onKey = (e) => {
      if (intro) return;
      if (mode === 'room') {
        if (e.key === 'ArrowRight') stepFilm(1);
        if (e.key === 'ArrowLeft') stepFilm(-1);
        if (e.key === 'Escape') toLobby();
      } else if (mode === 'film') {
        if (e.key === 'ArrowRight') stepSlide(1);
        if (e.key === 'ArrowLeft') stepSlide(-1);
        if (e.key === 'Escape') toRoom();
      } else if (e.key === 'Escape') navigate('/projects');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const hovered = rooms.find((r) => r.slug === hover);
  const item = reel[Math.min(slide, Math.max(0, reel.length - 1))];

  return (
    <div className="cin">
      <div className="cin__stage" ref={mount} aria-label="A 3D cinema showing Lamar's projects" role="img" />
      <div className={`cin__fade ${fade ? 'is-on' : ''}`} aria-hidden="true" />

      <Link className="cin__leave" to="/projects">
        ← Leave the cinema
      </Link>

      <button type="button" className="cin__menu-btn" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu((m) => !m)}>
        <span className="cin__burger" aria-hidden="true"><i /><i /><i /></span>
      </button>
      {menu && (
        <nav className="cin__menu" aria-label="Cinema menu">
          <button
            type="button"
            onClick={() => {
              setMenu(false);
              setIntro(true);
            }}
          >
            How it works
          </button>
          {mode !== 'lobby' && (
            <button
              type="button"
              onClick={() => {
                setMenu(false);
                toLobby();
              }}
            >
              Back to the lobby
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSoundOn(!sound);
              setSound(!sound);
            }}
          >
            Sound: {sound ? 'on' : 'off'}
          </button>
          <Link to="/projects">Leave the cinema</Link>
        </nav>
      )}

      {intro && (
        <div className="cin__intro" role="dialog" aria-modal="true" aria-labelledby="cin-intro-title">
          <div className="cin__intro-card">
            <p className="cin__ch">NOW ENTERING</p>
            <h2 id="cin-intro-title" className="cin__intro-title">
              The cinema
            </h2>
            <ol className="cin__steps">
              <li>
                <b>Pick a door.</b> Every room in the lobby is one kind of work.
              </li>
              <li>
                <b>Take a seat.</b> The curtains open and that room’s projects play on the big screen.
              </li>
              <li>
                <b>Play a film.</b> Each project plays as a film: the brief, every frame, the credits. 3D work stands on the stage.
              </li>
            </ol>
            <div className="cin__keys">
              <p>
                <b>Mouse or touch</b> Drag to look around, click a door or a button.
              </p>
              <p>
                <b>Keyboard</b> ← → change film or frame, Esc steps back.
              </p>
              <p>
                <b>VR headset</b> It’s a seated experience, so you don’t need any space to walk. Trigger selects, grip goes back, the right stick turns you.
              </p>
            </div>
            <button type="button" className="cin__watch cin__start" onClick={takeSeat} autoFocus>
              Take your seat
            </button>
          </div>
        </div>
      )}
      {hint && <p className="cin__hint">{mode === 'lobby' ? 'Drag to look around · click a door to go in' : 'Drag to look around'}</p>}

      {/* ---------- the lobby ---------- */}
      {mode === 'lobby' && (
        <div className="cin__ticket cin__ticket--lobby">
          <p className="cin__ch">THE LOBBY · {rooms.filter((r) => r.open).length} ROOMS OPEN</p>
          <h1 className="cin__title" key={hovered?.slug || 'lobby'}>
            {hovered ? hovered.name : 'Pick a room'}
          </h1>
          <p className="cin__tags">
            {hovered ? `${hovered.room} · ${hovered.open ? hovered.note.toLowerCase() : 'coming soon'}` : 'Every door is a channel. Walk in to see what’s playing.'}
          </p>
          <div className="cin__rooms">
            {rooms.map((r) => (
              <button
                key={r.slug}
                type="button"
                className="cin__room"
                style={{ '--c': r.color }}
                disabled={!r.open}
                onClick={() => enterDoor(r.slug)}
                onMouseEnter={() => {
                  T.current.hover = r.slug;
                  setHover(r.slug);
                }}
                onFocus={() => {
                  T.current.hover = r.slug;
                  setHover(r.slug);
                }}
              >
                {r.name}
                <small>{r.open ? r.count : 'soon'}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ---------- a room ---------- */}
      {mode === 'room' && (
        <div className="cin__ticket">
          <p className="cin__ch" style={{ color: room?.color }}>
            {room ? `${room.ch} · ${room.room.toUpperCase()} · ${Math.min(roomIndex + 1, films.length)}/${films.length}` : ''}
          </p>
          {current ? (
            <>
              <h1 className="cin__title" key={current.id}>
                {current.title}
              </h1>
              <p className="cin__tags">{[current.type?.name, yearOf(current.project_date)].filter(Boolean).join(' · ')}</p>
              <div className="cin__ctrl">
                <button type="button" onClick={() => stepFilm(-1)} aria-label="Previous film" disabled={films.length < 2}>
                  ←
                </button>
                <button type="button" className="cin__watch" onClick={openFilm}>
                  Play this film
                </button>
                <button type="button" onClick={() => stepFilm(1)} aria-label="Next film" disabled={films.length < 2}>
                  →
                </button>
              </div>
            </>
          ) : (
            <p className="cin__tags">{status === 'loading' ? 'Threading the film…' : 'Nothing playing in this room yet.'}</p>
          )}
          <div className="cin__links">
            <button type="button" className="cin__back" onClick={toLobby}>
              ← Back to the lobby
            </button>
          </div>
        </div>
      )}

      {/* ---------- a film ---------- */}
      {mode === 'film' && (
        <div className="cin__ticket">
          <p className="cin__ch" style={{ color: networkOf(film?.category?.slug).color }}>
            {film ? `${channelOf(film.category)} · ${film.title.toUpperCase()}` : ''}
            {reel.length > 0 && ` · ${slide + 1}/${reel.length}`}
          </p>
          <h1 className="cin__title cin__title--small" key={`${filmSlug}-${slide}`}>
            {item ? item.label : 'Threading the film…'}
          </h1>
          {modelSrc && <p className="cin__tags">The model is on the stage, turning.</p>}
          <div className="cin__ctrl">
            <button type="button" onClick={() => stepSlide(-1)} aria-label="Previous frame" disabled={slide === 0}>
              ←
            </button>
            <button type="button" className="cin__watch" onClick={() => stepSlide(1)} disabled={slide >= reel.length - 1}>
              {reel.length && slide >= reel.length - 1 ? 'The end' : 'Next frame →'}
            </button>
            <button type="button" onClick={() => stepSlide(1)} aria-label="Next frame" disabled={slide >= reel.length - 1}>
              →
            </button>
          </div>
          <div className="cin__links">
            <button type="button" className="cin__back" onClick={toRoom}>
              ← Back to the room
            </button>
            {film && (
              <Link className="cin__back" to={`/projects/${film.slug}`}>
                Read the 2D page
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
