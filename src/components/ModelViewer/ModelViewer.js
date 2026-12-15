import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import './ModelViewer.css';

/**
 * A Blender model (.glb) on a turntable: it spins slowly on its own,
 * drag to turn it, scroll or pinch to zoom. Any animation in the file plays on a loop.
 */
export default function ModelViewer({ src, poster, label = '3D model' }) {
  const mount = useRef(null);
  const [state, setState] = useState('loading');

  useEffect(() => {
    const el = mount.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xfff1e0, 2.2);
    key.position.set(4, 6, 5);
    scene.add(key, new THREE.HemisphereLight(0xffe8e0, 0x2a1214, 0.6));

    const camera = new THREE.PerspectiveCamera(35, el.clientWidth / el.clientHeight, 0.01, 1000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.2;
    const stopSpin = () => {
      controls.autoRotate = false;
    };
    controls.addEventListener('start', stopSpin);

    let mixer = null;
    let alive = true;
    new GLTFLoader().load(
      src,
      (gltf) => {
        if (!alive) return;
        const model = gltf.scene;
        // centre it and frame it, whatever size it was modelled at
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const centre = box.getCenter(new THREE.Vector3());
        model.position.sub(centre);
        scene.add(model);
        const r = size.length() / 2;
        const dist = r / Math.sin((camera.fov * Math.PI) / 360);
        camera.position.set(dist * 0.62, dist * 0.38, dist * 0.7);
        camera.near = dist / 100;
        camera.far = dist * 10;
        camera.updateProjectionMatrix();
        controls.minDistance = r * 1.2;
        controls.maxDistance = dist * 2;
        controls.update();
        if (gltf.animations.length) {
          mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
        }
        setState('ready');
      },
      undefined,
      () => alive && setState('error')
    );

    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const dt = clock.getDelta();
      if (mixer) mixer.update(dt);
      controls.update();
      renderer.render(scene, camera);
    });

    const ro = new ResizeObserver(() => {
      if (!el.clientWidth) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    });
    ro.observe(el);

    return () => {
      alive = false;
      ro.disconnect();
      renderer.setAnimationLoop(null);
      controls.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach((m) => m.dispose());
      });
      pmrem.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [src]);

  return (
    <figure className={`mv is-${state}`}>
      <div className="mv__stage" ref={mount} role="img" aria-label={`${label}: drag to turn it around`} />
      {state !== 'ready' && poster && <img className="mv__poster" src={poster} alt="" />}
      <figcaption className="mv__hint">{state === 'error' ? 'The model didn’t load.' : 'Drag to turn · scroll to zoom'}</figcaption>
    </figure>
  );
}
