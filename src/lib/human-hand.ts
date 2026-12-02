import { Matrix4, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export async function loadHumanHand(url: string) {
  const { scene } = await new GLTFLoader().loadAsync(url);
  const joint = (name: string) => {
    const object = scene.getObjectByName(name);
    if (!object) throw new Error("WebXR hand reference joint missing");
    return object.getWorldPosition(new Vector3());
  };
  const wrist = joint("wrist");
  const length = joint("middle-finger-phalanx-proximal").sub(wrist).normalize();
  const radial = joint("index-finger-phalanx-proximal").sub(
    joint("pinky-finger-phalanx-proximal"),
  );
  radial.addScaledVector(length, -radial.dot(length)).normalize();
  const palmar = length.clone().cross(radial).normalize();
  const alignment = new Matrix4().makeBasis(radial, palmar, length).invert();
  alignment.multiply(new Matrix4().makeTranslation(-wrist.x, -wrist.y, -wrist.z));
  scene.applyMatrix4(alignment);
  scene.position.multiplyScalar(45);
  scene.scale.multiplyScalar(45);

  const skin = new MeshStandardMaterial({ color: "#b77c66", roughness: 0.68 });
  scene.traverse((object) => {
    if (object instanceof Mesh) object.material = skin;
  });
  return scene;
}
