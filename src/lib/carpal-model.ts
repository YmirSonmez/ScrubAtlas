import {
  AmbientLight,
  BoxGeometry,
  CatmullRomCurve3,
  Raycaster,
  TubeGeometry,
  TorusGeometry,
  MeshBasicMaterial,
  Vector2,
  Color,
  PlaneGeometry,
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
import { loadHumanHand } from "./human-hand";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export type ModelView = "human" | "overview" | "cross";

export type AnatomyLayer = "bones" | "tendons" | "nerve" | "ligament";

export function mountCarpalModel(canvas: HTMLCanvasElement, onSelect: (layer: AnatomyLayer) => void) {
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
  const anatomy = new Group();
  anatomy.add(...Object.values(layers));
  const exterior = new Group();
  exterior.visible = false;
  scene.add(anatomy, exterior);

  function add<T extends Mesh>(group: import("three").Object3D, mesh: T, x: number, y: number, z: number) {
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }

  const ivory = new MeshStandardMaterial({ color: "#dcbd9f", roughness: 0.82 });
  const boneShapes = [
    [-1.53, -0.17, -0.76, 0.69, 0.65, 0.91], [-0.57, -0.91, -0.79, 0.66, 0.58, 0.79],
    [0.52, -1.05, -0.91, 0.51, 0.54, 0.69], [1.41, -0.47, -0.74, 0.63, 0.72, 0.81],
    [-1.35, -0.39, 0.76, 0.79, 0.77, 0.74], [-0.44, -1.03, 0.74, 0.56, 0.52, 0.79],
    [0.61, -0.94, 0.78, 0.64, 0.57, 0.91], [1.56, -0.32, 0.66, 0.57, 0.85, 0.73],
  ];
  boneShapes.forEach(([x, y, z, w, h, d], index) => {
    const geometry = new SphereGeometry(1, 36, 24);
    const vertices = geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const px = vertices.getX(i), py = vertices.getY(i), pz = vertices.getZ(i);
      const surface = 1 + 0.11 * Math.sin(px * 4 + index) * Math.cos(pz * 3) + 0.07 * py * pz;
      vertices.setXYZ(i, px * w * surface, py * h * surface, pz * d * surface);
    }
    geometry.computeVertexNormals();
    const bone = add(layers.bones, new Mesh(geometry, ivory), x, y, z);
    bone.rotation.set(0.12 * Math.sin(index), 0.23 * Math.cos(index), x * 0.19);
  });

  function tissue(x: number, y: number, radius: number, material: MeshStandardMaterial, group: Group) {
    const path = new CatmullRomCurve3([
      new Vector3(x * 0.92 - 0.28, y - 0.09, -3.04),
      new Vector3(x, y + 0.05, -1.43),
      new Vector3(x * 0.96, y, 0),
      new Vector3(x * 1.04 + 0.09, y + 0.06, 1.42),
      new Vector3(x * 1.3 + 0.18, y - 0.19, 3.03),
    ]);
    return add(group, new Mesh(new TubeGeometry(path, 64, radius, 18, false), material), 0, 0, 0);
  }
  const flexor = new MeshStandardMaterial({ color: "#7cbab5", roughness: 0.47 });
  const deepFlexor = new MeshStandardMaterial({ color: "#548f91", roughness: 0.54 });
  const tendonPositions = [
    [-1.12, 0.14], [-0.56, 0.12], [0.02, 0.11], [0.61, 0.14],
    [-0.98, -0.39], [-0.41, -0.43], [0.17, -0.43], [0.75, -0.37], [1.21, 0.16],
  ];
  tendonPositions.forEach(([x, y], i) => tissue(x, y, i === 8 ? 0.14 : 0.17, i >= 4 && i < 8 ? deepFlexor : flexor, layers.tendons));

  const amber = new MeshStandardMaterial({ color: "#e4b858", roughness: 0.48 });
  const nerve = tissue(-0.19, 0.53, 0.23, amber, layers.nerve);
  const nerveVertices = nerve.geometry.attributes.position;
  const nerveOriginal = Float32Array.from(nerveVertices.array);
  const strap = new MeshStandardMaterial({
    color: "#bfa5d8", transparent: true, opacity: 0.62, depthWrite: false, roughness: 0.85,
  });
  const roof = add(layers.ligament, new Mesh(new BoxGeometry(3.7, 0.22, 2.27, 36, 2, 24), strap), 0, 0.95, 0);
  const vertices = roof.geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), z = vertices.getZ(i);
    vertices.setY(i, vertices.getY(i) - 0.14 * x ** 2 + 0.04 * Math.cos(z * 2.3) + 0.013 * Math.sin(z * 30));
  }
  vertices.needsUpdate = true;
  roof.geometry.computeVertexNormals();
  roof.renderOrder = 1;

  const floor = add(scene, new Mesh(new PlaneGeometry(200, 200), new MeshStandardMaterial({ color: "#152638", roughness: 1 })), 0, -1.72, 0);
  floor.rotation.x = -Math.PI / 2;
  scene.add(new AmbientLight("#d3edff", 1.35));
  const key = new DirectionalLight("#fff1dc", 2.45);
  key.position.set(5, 8, 4);
  scene.add(key);
  const rim = new DirectionalLight("#7cb9ff", 1.75);
  rim.position.set(-5, 2, -5);
  scene.add(rim);

  const draw = () => renderer.render(scene, camera);
  let currentView: ModelView = "overview";
  function view(mode: ModelView) {
    if (mode === "human" && !exterior.children.length) return;
    currentView = mode;
    exterior.visible = mode === "human";
    anatomy.visible = mode !== "human";
    controls.maxDistance = mode === "human" ? 34 : 19;
    controls.target.set(0, 0, mode === "human" ? 3.15 : 0);
    camera.position.copy(
      mode === "human" ? new Vector3(3.9, 16, 8)
        : mode === "cross" ? new Vector3(0, 1.15, 10)
          : new Vector3(6, 5, 8.5),
    );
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
  const ray = new Raycaster();
  let pointerStart: Vector2 | undefined;
  let multitouch = false;
  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary) { multitouch = true; return; }
    multitouch = false;
    pointerStart = new Vector2(event.clientX, event.clientY);
  });
  canvas.addEventListener("pointerup", (event) => {
    if (currentView === "human" || !event.isPrimary || !pointerStart || multitouch) return;
    const distance = pointerStart.distanceTo(new Vector2(event.clientX, event.clientY));
    pointerStart = undefined;
    if (distance > 6) return;
    const bounds = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(
      (event.clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (event.clientY - bounds.top) / bounds.height * 2,
    ), camera);
    const active = Object.entries(layers).filter(([, group]) => group.visible);
    const hit = ray.intersectObjects(active.map(([, group]) => group), true)[0];
    const selected = active.find(([, group]) => group === hit?.object.parent);
    if (selected) onSelect(selected[0] as AnatomyLayer);
  });

  return {
    view,
    async loadExterior(url: string) {
      exterior.add(await loadHumanHand(url));
      const marker = add(exterior, new Mesh(
        new TorusGeometry(0.52, 0.032, 10, 42),
        new MeshBasicMaterial({ color: "#54e5c8", depthTest: false }),
      ), 0.02, 0.98, 0.22);
      marker.rotation.x = -Math.PI / 2;
      marker.renderOrder = 2;
    },
    select(name: AnatomyLayer | null) {
      for (const [id, group] of Object.entries(layers)) {
        group.traverse((object) => {
          if (object instanceof Mesh && object.material instanceof MeshStandardMaterial) {
            object.material.emissive.set(id === name ? "#ffe5ad" : "#000000");
            object.material.emissiveIntensity = id === name ? 0.29 : 0;
          }
        });
      }
      draw();
    },
    pressure(amount: number) {
      for (let i = 0; i < nerveVertices.count; i++) {
        const [x, y, z] = nerveOriginal.subarray(i * 3, i * 3 + 3);
        const compression = amount * Math.exp(-(z * z) / 0.63);
        nerveVertices.setXYZ(i, x, y - compression * (0.16 + (y - 0.53) * 0.55), z);
      }
      nerveVertices.needsUpdate = true;
      nerve.geometry.computeVertexNormals();
      draw();
    },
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
