import {
  AmbientLight,
  BoxGeometry,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function mountCarpalModel(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  const scene = new Scene();
  scene.background = new Color("#101c2b");
  const camera = new PerspectiveCamera(39, 1, 0.1, 60);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false;
  controls.enablePan = false;
  controls.minDistance = 4;
  controls.maxDistance = 19;
  controls.target.set(0, 0, 0);
  const layers = {
    bones: new Group(),
    tendons: new Group(),
    nerve: new Group(),
    ligament: new Group(),
  };
  scene.add(...Object.values(layers));

  function add<T extends Mesh>(group: import("three").Object3D, mesh: T, x: number, y: number, z: number) {
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }

  const ivory = new MeshStandardMaterial({ color: "#e2ccb1", roughness: 0.75 });
  for (const z of [-1.05, 0.6]) {
    for (const [x, y, width] of [
      [-1.72, -0.24, 0.6], [-0.99, -0.91, 0.64], [0.05, -1.02, 0.62],
      [1.02, -0.86, 0.56], [1.73, -0.23, 0.58],
    ]) {
      const bone = add(layers.bones, new Mesh(new SphereGeometry(1, 32, 24), ivory), x, y, z);
      bone.scale.set(width, 0.56, 0.84);
      bone.rotation.z = x * 0.24;
    }
  }

  const flexor = new MeshStandardMaterial({ color: "#57cbcc", roughness: 0.5 });
  const tendonPositions = [
    [-1.12, 0.14], [-0.56, 0.12], [0.02, 0.11], [0.61, 0.14],
    [-0.98, -0.39], [-0.41, -0.43], [0.17, -0.43], [0.75, -0.37],
    [1.21, 0.16],
  ];
  tendonPositions.forEach(([x, y], i) => {
    const tendon = add(layers.tendons, new Mesh(new CapsuleGeometry(i === 8 ? 0.14 : 0.17, 5.6, 6, 16), flexor), x, y, 0);
    tendon.rotation.x = Math.PI / 2;
  });

  const amber = new MeshStandardMaterial({ color: "#ffc74b", roughness: 0.55 });
  const nerve = add(layers.nerve, new Mesh(new CapsuleGeometry(0.25, 5.9, 8, 24), amber), -0.19, 0.61, 0);
  nerve.rotation.x = Math.PI / 2;
  nerve.scale.set(1.4, 1, 0.72);

  const strap = new MeshStandardMaterial({
    color: "#ad93ff", transparent: true, opacity: 0.56, depthWrite: false,
  });
  const roof = add(layers.ligament, new Mesh(new BoxGeometry(3.88, 0.2, 2.1, 15, 1, 12), strap), 0, 1.0, 0);
  const vertices = roof.geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    vertices.setY(i, vertices.getY(i) - 0.12 * vertices.getX(i) ** 2);
  }
  vertices.needsUpdate = true;
  roof.geometry.computeVertexNormals();
  roof.renderOrder = 1;

  const floor = add(
    scene,
    new Mesh(new CylinderGeometry(4.5, 4.5, 0.045, 64), new MeshStandardMaterial({ color: "#18283c" })),
    0, -1.74, 0,
  );
  floor.receiveShadow = false;
  scene.add(new AmbientLight("#d3edff", 1.9));
  const key = new DirectionalLight("#fff1dc", 3.1);
  key.position.set(5, 8, 4);
  scene.add(key);

  const draw = () => renderer.render(scene, camera);
  function view(mode: "overview" | "cross") {
    camera.position.copy(mode === "cross" ? new Vector3(0, 1.15, 10) : new Vector3(6, 5, 8.5));
    controls.update();
    draw();
  }
  function resize() {
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  }
  controls.addEventListener("change", draw);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  view("overview");
  resize();
  return {
    view,
    rotate(direction: number) {
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new Vector3(0, 1, 0), direction * Math.PI / 8);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    },
    zoom(factor: number) {
      const offset = camera.position.clone().sub(controls.target);
      offset.setLength(Math.max(controls.minDistance, Math.min(controls.maxDistance, offset.length() * factor)));
      camera.position.copy(controls.target).add(offset);
      controls.update();
    },
    setLayer(name: keyof typeof layers, visible: boolean) {
      layers[name].visible = visible;
      draw();
    },
  };
}
