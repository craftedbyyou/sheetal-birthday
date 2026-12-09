
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.getElementById("bikeCanvas");
const container = canvas?.parentElement;

if (canvas && container) {
  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(5, 2.5, 6);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene.add(new THREE.HemisphereLight(0xcaffdf, 0x14251d, 2));

  const keyLight = new THREE.DirectionalLight(0xffffff, 3);
  keyLight.position.set(4, 7, 5);
  scene.add(keyLight);

  const greenLight = new THREE.PointLight(0x38ff9a, 35, 12);
  greenLight.position.set(-3, 2, -2);
  scene.add(greenLight);

  
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance =10
  controls.maxDistance = 20
  controls.maxPolarAngle = Math.PI / 2
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.8

  const loader = new GLTFLoader();

  loader.load(
    "./models/hunter-350.glb",
    (gltf) => {
      const bike = gltf.scene;
    bike.traverse((child) => {
  if (child.isMesh) {
    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material];

    materials.forEach((material) => {
      console.log(
        "BIKE PART:",
        child.name,
        "| MATERIAL:",
        material.name
      );
    });
  }
});

      const box = new THREE.Box3().setFromObject(bike);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      bike.position.sub(center);

      const maxDimension = Math.max(size.x, size.y, size.z);
      bike.scale.setScalar(4 / maxDimension);

      scene.add(bike);

      controls.target.set(0, 0, 0);
      camera.lookAt(0, 0, 0);

      console.log("Hunter 350 model loaded");
    },
    undefined,
    (error) => {
      console.error("Could not load the bike model:", error);
    }
  );

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}
