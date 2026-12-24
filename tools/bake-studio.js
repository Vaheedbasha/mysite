/* Bakes the studio reflections used by src/scene.js into src/studio.png, so
   visitors' devices do not have to calculate them (over a second on some
   laptops). Only needed again if the light panels below change: bundle this
   file, open it in a browser and save window.baked as the PNG. */
import { Mesh, MeshBasicMaterial, PlaneGeometry, OrthographicCamera, PMREMGenerator, Scene, ShaderMaterial, WebGLRenderer, WebGLRenderTarget } from "three";

const renderer = new WebGLRenderer();
const room = new Scene();
const panel = (color, power, w, h, x, y, z) => {
  const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color }));
  m.material.color.multiplyScalar(power);
  m.position.set(x, y, z);
  m.lookAt(0, 0, 0);
  room.add(m);
};
panel("#ff8a14", 8, 5, 9, 9, 1, 5);
panel("#fff1df", 5, 14, 2.5, -2, 9, 5);
panel("#ffd9b0", 1.6, 4, 8, -10, 0, 4);
panel("#ff6a00", 5, 14, 2, 0, -8, 3);
panel("#f2d9bd", 0.55, 16, 9, -3, 3, 11); // soft front fill, so faces never go black

const target = new PMREMGenerator(renderer).fromScene(room, 0.035);

// Levels 0 and 1 are only for mirror-smooth metal, which the site does not use.
// Each row of the picture is one level (64, 32, 16, 8 px), each column a cube face.
// Stored as sqrt(light / 8), which keeps bright panels and smooth darks in 8 bits.
const copy = new ShaderMaterial({
  uniforms: { map: { value: target.texture }, face: { value: 0 }, lod: { value: 0 } },
  vertexShader: "varying vec2 v; void main() { v = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `uniform samplerCube map; uniform int face; uniform float lod; varying vec2 v;
    void main() {
      vec3 d = face == 0 ? vec3(1.0, -v.y, -v.x) : face == 1 ? vec3(-1.0, -v.y, v.x)
        : face == 2 ? vec3(v.x, 1.0, v.y) : face == 3 ? vec3(v.x, -1.0, -v.y)
        : face == 4 ? vec3(v.x, -v.y, 1.0) : vec3(-v.x, -v.y, -1.0);
      gl_FragColor = vec4(sqrt(clamp(textureLod(map, d, lod).rgb / 8.0, 0.0, 1.0)), 1.0);
    }`,
  depthTest: false,
});
const quad = new Mesh(new PlaneGeometry(2, 2), copy);
quad.frustumCulled = false;
const stage = new Scene().add(quad);
const canvas = Object.assign(document.createElement("canvas"), { width: 384, height: 120 });
let y = 0;
for (let lod = 2; lod <= 5; lod++) {
  const size = 256 >> lod;
  const flat = new WebGLRenderTarget(size, size);
  const pixels = new Uint8Array(size * size * 4);
  for (let face = 0; face < 6; face++) {
    copy.uniforms.face.value = face;
    copy.uniforms.lod.value = lod;
    renderer.setRenderTarget(flat);
    renderer.render(stage, new OrthographicCamera());
    renderer.readRenderTargetPixels(flat, 0, 0, size, size, pixels);
    canvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(pixels), size, size), face * size, y);
  }
  y += size;
}
window.baked = canvas.toDataURL("image/png");
