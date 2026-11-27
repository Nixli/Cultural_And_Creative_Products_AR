// Load the exported GLBs through the project's real GLTFLoader in a Chromium WebGL context.
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = fileURLToPath(new URL('../../../', import.meta.url))
const [browser, outputArg] = process.argv.slice(2)
if (!browser || !outputArg) {
  throw new Error('Usage: node verify_three.mjs /path/to/chrome /path/to/output')
}
const output = resolve(outputArg)
const profile = await mkdtemp(join(tmpdir(), 'qiniandian-chromium-'))
const threeDir = join(project, 'node_modules', 'three')
const assets = new Set(['qiniandian-v2.glb', 'qiniandian-v2-hd.glb', 'qiniandian-v2-hotspots.json'])
const page = String.raw`<!doctype html>
<meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script>
<script type="module">
import * as T from 'three';
import { GLTFLoader } from '/three/examples/jsm/loaders/GLTFLoader.js';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function distanceToComponent(point, component) {
  const face = new T.Triangle();
  const sample = new T.Vector3();
  let distance = Infinity;
  component.traverse(node => {
    if (!node.isMesh) return;
    const positions = node.geometry.attributes.position;
    const index = node.geometry.index;
    const vertex = i => index ? index.getX(i) : i;
    for (let i = 0; i < (index ? index.count : positions.count); i += 3) {
      face.a.fromBufferAttribute(positions, vertex(i)).applyMatrix4(node.matrixWorld);
      face.b.fromBufferAttribute(positions, vertex(i+1)).applyMatrix4(node.matrixWorld);
      face.c.fromBufferAttribute(positions, vertex(i+2)).applyMatrix4(node.matrixWorld);
      face.closestPointToPoint(point, sample);
      distance = Math.min(distance, point.distanceTo(sample));
    }
  });
  return distance;
}

function checkRoofCoverage(model) {
  const ray = new T.Raycaster();
  const down = new T.Vector3(0, -1, 0);
  for (const level of ['Upper', 'Middle', 'Lower']) {
    const roof = model.getObjectByName('RoofShell' + level);
    const shell = roof.children.find(child => child.material?.name === 'Blue glazed pan tiles');
    assert(shell, 'Missing blue pan tiles on ' + level);
    const span = new T.Box3().setFromObject(shell).getSize(new T.Vector3());
    for (let i = 0; i < 48; i++) {
      const angle = 2*Math.PI*(i+.325)/48;
      const radius = .405*span.x;
      ray.set(new T.Vector3(radius*Math.sin(angle), 1, radius*Math.cos(angle)), down);
      assert(ray.intersectObject(shell, false).length, 'Roof gap or inward normal on ' + level + ' at probe ' + i);
    }
  }
  return 144;
}

async function run() {
  const metadata = await fetch('/models/qiniandian-v2-hotspots.json').then(response => response.json());
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1100, 760);
  renderer.setClearColor(0x303f4e, 1);
  const camera = new T.OrthographicCamera(-.56, .56, .387, -.387, .01, 12);
  camera.position.set(.72, .57, 1.45);
  camera.lookAt(0, 0, 0);
  const loader = new GLTFLoader();
  const results = [];
  for (const name of ['qiniandian-v2.glb', 'qiniandian-v2-hd.glb']) {
    const buffer = await fetch('/models/' + name).then(response => response.arrayBuffer());
    const { scene: model } = await loader.parseAsync(buffer, '');
    const root = model.getObjectByName(metadata.root);
    assert(root && root.children.length > 10, 'Missing hierarchy');
    model.updateMatrixWorld(true);
    const roofSurfaceProbes = checkRoofCoverage(model);
    const bounds = new T.Box3().setFromObject(model);
    const dimensions = bounds.getSize(new T.Vector3());
    const center = bounds.getCenter(new T.Vector3());
    const maxScale = .92 / Math.max(...dimensions.toArray());
    assert(maxScale > .08, 'Base scale is below the current AR visibility cutoff');
    const anchorDistances = {};
    for (const spot of metadata.hotspots) {
      const node = model.getObjectByName(spot.node);
      const component = model.getObjectByName(spot.component);
      assert(node && component && !node.isMesh, 'Missing ' + spot.node);
      const point = node.getWorldPosition(new T.Vector3());
      assert(point.distanceTo(new T.Vector3(...spot.localPosition)) < 1e-6, 'Moved ' + spot.node);
      const distance = distanceToComponent(point, component);
      assert(distance < .008, 'Anchor is far from ' + spot.component + ': ' + distance);
      anchorDistances[spot.node] = +distance.toFixed(6);
    }
    const materials = new Set();
    let mappedPrimitives = 0;
    model.traverse(node => {
      if (!node.isMesh) return;
      materials.add(node.material);
      if (node.material.map) {
        assert(node.material.map.image?.width > 0, 'Texture failed to decode on ' + node.name);
        mappedPrimitives++;
      }
    });
    assert(mappedPrimitives >= 16, 'Expected tiled and painted surfaces');
    const scene = new T.Scene();
    model.position.sub(center);
    const presentation = new T.Group();
    presentation.scale.setScalar(maxScale);
    presentation.add(model);
    const key = new T.DirectionalLight(0xffe0b7, 2.7);
    key.position.set(-2, 3, 4);
    scene.add(presentation, new T.AmbientLight(0xb9ccec, 1.6), key);
    renderer.render(scene, camera);
    assert(renderer.info.render.calls > 20, 'No model was rendered');
    assert(!renderer.getContext().getError(), 'WebGL reported an error');
    results.push({
      name, min: bounds.min.toArray(), max: bounds.max.toArray(),
      center: center.toArray(), maxScale, calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles, materials: materials.size,
      mappedPrimitives, anchorDistances, roofSurfaceProbes, image: renderer.domElement.toDataURL('image/png'),
    });
  }
  renderer.dispose();
  return { threeRevision: T.REVISION, results };
}

try {
  const report = await run();
  await fetch('/result', { method: 'POST', body: JSON.stringify(report) });
} catch (error) {
  await fetch('/result', { method: 'POST', body: JSON.stringify({error: error.stack}) });
}
</script>`;

let acceptResult;
const result = new Promise(resolveResult => { acceptResult = resolveResult })
const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://127.0.0.1')
    if (request.method === 'POST' && pathname === '/result') {
      const chunks = []
      for await (const chunk of request) chunks.push(chunk)
      acceptResult(JSON.parse(Buffer.concat(chunks).toString()))
      response.end('OK')
    } else if (pathname === '/') {
      response.setHeader('Content-Type', 'text/html; charset=utf-8')
      response.end(page)
    } else if (pathname.startsWith('/models/') && assets.has(pathname.slice(8))) {
      response.end(await readFile(join(project, 'public', 'qiniandian', pathname.slice(8))))
    } else if (pathname.startsWith('/three/') && pathname.endsWith('.js')) {
      const path = resolve(threeDir, pathname.slice(7))
      if (!path.startsWith(threeDir+sep)) throw new Error('Invalid Three.js path')
      const source = await readFile(path)
      response.setHeader('Content-Type', 'text/javascript')
      response.end(source)
    } else {
      response.writeHead(404).end()
    }
  } catch (error) {
    console.error(error.message)
    response.writeHead(500).end()
  }
})

server.listen(0, '127.0.0.1')
await once(server, 'listening')
const chrome = spawn(browser, [
  '--headless=new', '--disable-extensions', '--disable-background-networking',
  '--no-first-run', '--disable-gpu-sandbox', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--user-data-dir='+profile,
  'http://127.0.0.1:'+server.address().port,
], { stdio: 'ignore', windowsHide: true })
let timer
try {
  const report = await Promise.race([
    result,
    new Promise((_,reject) => {
      chrome.once('error', reject)
      chrome.once('exit', code => reject(new Error('Chromium exited before verification: '+code)))
      timer = setTimeout(() => reject(new Error('Chromium model verification timed out')), 55000)
    }),
  ])
  if (report.error) throw new Error(report.error)
  await mkdir(output, { recursive: true })
  for (const entry of report.results) {
    const {image, name} = entry
    await writeFile(join(output, name.replace('.glb', '-three.png')),
      Buffer.from(image.split(',')[1], 'base64'))
    delete entry.image
    console.log(name, entry.triangles, 'triangles,', entry.calls, 'draw calls, 8 anchors')
  }
  await writeFile(join(output,'three-verification.json'), JSON.stringify(report,null,2)+'\n')
} finally {
  clearTimeout(timer)
  chrome.kill()
  server.close()
}
