import * as T from "three";
import {OrbitControls} from "./vendor/examples/jsm/controls/OrbitControls.js";
import {GLTFLoader} from "./vendor/examples/jsm/loaders/GLTFLoader.js";

const el = id => document.getElementById(id);
const fmt = n => n.toLocaleString("it-IT", {maximumFractionDigits: 3});
const status = el("status");
const panel = el("panel");
const canvas = el("scene");
const cell = el("cell");
const lab = el("lab");
const svg = el("map");
const showPanel = open => {
  panel.hidden = !open;
  el("dashboard").setAttribute("aria-expanded", String(open));
};
el("dashboard").onclick = () => showPanel(panel.hidden);
el("close").onclick = () => {
  showPanel(false);
  el("dashboard").focus();
};
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !panel.hidden) el("close").click();
});
if (document.fullscreenEnabled) {
  el("full").onclick = () => document.fullscreenElement
    ? document.exitFullscreen() : document.documentElement.requestFullscreen();
} else el("full").hidden = true;

function dashboard({tiles,labs}) {
  const x = Math.min(...tiles.map(t => t.x));
  const y = Math.max(...tiles.map(t => t.y));
  const cols = 1 + (Math.max(...tiles.map(t => t.x)) - x) / 1000;
  const rows = 1 + (y - Math.min(...tiles.map(t => t.y))) / 1000;
  svg.setAttribute("viewBox", [0,0,cols,rows].join(" "));
  const rects = new Map();
  function select(id) {
    cell.value = id;
    const items = id ? tiles.filter(t => t.id === id) : tiles;
    const sum = key => fmt(items.reduce((n,t) => n + t[key], 0));
    const area = fmt(items.reduce((n,t) => n + t.area, 0) / 1e6);
    el("metrics").textContent = area + " km² (UTM 33N) · " + sum("volumes") + " volumi su " +
      sum("count") + " sagome · " + sum("estimated") + " stime EUBUCCO";
    if (tiles[0]?.adapted != null) {
      el("metrics").textContent += " · " + sum("adapted") + " basi adattate · " + sum("review") + " da rivedere";
    }
    for (const [key,rect] of rects) rect.classList.toggle("selected", id === key);
    return id ? items[0] : null;
  }
  for (const t of tiles) {
    const rect = document.createElementNS(svg.namespaceURI,"rect");
    const color = new T.Color("#f9de96").lerp(new T.Color("#046258"), t.count ? t.volumes/t.count : 0);
    rect.setAttribute("x", (t.x - x)/1000);
    rect.setAttribute("y", (y - t.y)/1000);
    rect.setAttribute("width", "1");
    rect.setAttribute("height", "1");
    rect.setAttribute("fill", t.count ? color.getStyle() : "#c0cccd");
    const title = document.createElementNS(svg.namespaceURI,"title");
    title.textContent = t.id + " · " + t.volumes + " / " + t.count;
    rect.append(title);
    rect.onclick = () => {
      cell.value = t.id;
      cell.dispatchEvent(new Event("change"));
    };
    rects.set(t.id,rect);
    svg.append(rect);
    cell.add(new Option(title.textContent,t.id));
  }
  for (const [i,place] of labs.entries()) lab.add(new Option(place.name,String(i)));
  select("");
  cell.onchange = () => select(cell.value);
  return select;
}

function terrainMaterial() {
  const material = new T.MeshLambertMaterial({side:T.DoubleSide, flatShading:true});
  // Elevation tint is illustrative. Compute in world space even for translated meshes.
  material.onBeforeCompile = shader => {
    shader.vertexShader = "varying float altitude;\n" + shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\naltitude = (modelMatrix * vec4(transformed,1.)).y;"
    );
    shader.fragmentShader = "varying float altitude;\n" + shader.fragmentShader.replace(
      "#include <color_fragment>", `
        vec3 sand = vec3(.56,.63,.44);
        vec3 olive = vec3(.24,.42,.28);
        vec3 high = vec3(.135,.28,.225);
        diffuseColor.rgb = mix(sand,olive,smoothstep(0.,260.,altitude));
        diffuseColor.rgb = mix(diffuseColor.rgb,high,smoothstep(200.,850.,altitude));
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.69,.64,.49),smoothstep(800.,1400.,altitude));
      `
    );
  };
  return material;
}

async function start() {
  const response = await fetch("./index.json");
  if (!response.ok) throw Error("Indice non disponibile");
  const data = await response.json();
  const select = dashboard(data);
  if (!canvas.getContext("webgl2",{alpha:true,antialias:true})) {
    el("tools").hidden = true;
    lab.disabled = true;
    el("show").disabled = el("white").disabled = true;
    showPanel(true);
    status.textContent = "WebGL 2 non disponibile. Consulta la griglia di copertura.";
    return;
  }
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1,1,1,-1,1,100000);
  const orbit = new OrbitControls(camera,canvas);
  orbit.screenSpacePanning = false;
  orbit.maxPolarAngle = Math.PI * .48;
  orbit.listenToKeyEvents(canvas);
  canvas.tabIndex = 0;
  const sun = new T.DirectionalLight(0xfff0d7,2.7);
  const sky = new T.HemisphereLight(0xe4f6ff,0xe9d2b9,1.56);
  scene.add(sun,sky,sun.target);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const resolution = innerWidth > 900 ? 2048 : 1024;
  sun.shadow.mapSize.set(resolution,resolution);
  sun.shadow.normalBias = .5;
  sun.shadow.bias = -.00012;

  const loader = new GLTFLoader();
  const land = (await loader.loadAsync(data.terrain)).scene;
  const bounds = new T.Box3().setFromObject(land);
  const center = bounds.getCenter(new T.Vector3());
  const colored = terrainMaterial();
  const neutral = new T.MeshLambertMaterial({color:0xe9e6da,flatShading:true,side:T.DoubleSide});
  const brick = new T.MeshLambertMaterial({color:0xfff1d3,flatShading:true,side:T.DoubleSide});
  function paint(group,mat) {
    group?.traverse(obj => {
      if (!obj.isMesh) return;
      obj.material = mat;
      obj.receiveShadow = true;
      obj.castShadow = group !== land;
    });
  }
  paint(land,colored);
  scene.add(land);

  let pending = false;
  function draw() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const span = Math.max(camera.right,camera.top) / camera.zoom;
      const radius = Math.max(250,span * 1.7);
      sun.castShadow = span < 1800;
      sun.target.position.copy(orbit.target);
      sun.position.copy(orbit.target).add(new T.Vector3(-2500,3200,1400));
      Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:10000});
      sun.shadow.camera.updateProjectionMatrix();
      el("needle").style.transform = "rotate(" + orbit.getAzimuthalAngle() + "rad)";
      renderer.render(scene,camera);
      const {triangles,calls} = renderer.info.render;
      canvas.dataset.triangles = triangles;
      canvas.dataset.calls = calls;
    });
  }
  orbit.addEventListener("change",draw);
  const setView = (angle,tilt) => {
    camera.position.setFromSphericalCoords(35000,tilt,angle).add(orbit.target);
    camera.updateProjectionMatrix();
    orbit.update();
    el("top").textContent = tilt < .01 ? "3D" : "2D";
    draw();
  };
  function resize() {
    const aspect = innerWidth/innerHeight;
    renderer.setSize(innerWidth,innerHeight);
    const half = Math.max(8300,11600 / aspect);
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
    orbit.minZoom = .5;
    orbit.maxZoom = half / 40;
    camera.updateProjectionMatrix();
    draw();
  }
  const feature = el("feature");
  let clearSelection = () => { feature.textContent = ""; };
  const home = () => {
    clearSelection();
    lab.value = "";
    select("");
    orbit.target.copy(center);
    camera.zoom = 1;
    setView(-1.22,.96);
  };
  function focus(place) {
    if (!place) return home();
    clearSelection();
    if (place.radius) {
      feature.textContent = "Raggio " + place.radius + " m · " + fmt(place.volumes) + " volumi su " +
        fmt(place.count) + " sagome · " + fmt(place.estimated) + " stime EUBUCCO";
    }
    const ray = new T.Raycaster(new T.Vector3(place.x,3000,-place.y),new T.Vector3(0,-1,0));
    const hit = ray.intersectObject(land,true)[0];
    orbit.target.set(place.x,hit?.point.y ?? place.z ?? center.y,-place.y);
    camera.zoom = Math.min(camera.right,camera.top) / (place.id ? 780 : 410);
    setView(-.48,1);
    if (innerWidth <= 700) showPanel(false);
  }
  resize();
  home();
  window.addEventListener("resize",resize);
  lab.onchange = () => {
    select("");
    focus(data.labs[lab.value]);
  };
  cell.onchange = () => {
    lab.value = "";
    focus(select(cell.value));
  };
  el("reset").onclick = home;
  el("north").onclick = () => setView(0,orbit.getPolarAngle());
  el("top").onclick = () => setView(0,orbit.getPolarAngle() < .01 ? 1 : .0001);
  function zoom(factor) {
    camera.zoom = T.MathUtils.clamp(camera.zoom * factor,orbit.minZoom,orbit.maxZoom);
    camera.updateProjectionMatrix();
    draw();
  }
  el("plus").onclick = () => zoom(1.6);
  el("minus").onclick = () => zoom(1/1.6);
  let buildings;
  const diagnostic = new T.MeshLambertMaterial({vertexColors:true, flatShading:true});
  const foundation = {
    adapted:"Base adattata alla mesh",
    within:"Scarto iniziale entro 1 m",
    clearance:"Da verificare · terreno vicino o sopra la sommità",
    missing:"Da verificare · terreno incompleto",
    topology:"Da verificare · topologia",
    precision:"Da verificare · precisione della mesh"
  };
  const updateLayers = () => {
    if (buildings) buildings.visible = el("show").checked;
    if (!el("show").checked) clearSelection();
    paint(land,el("white").checked ? neutral : colored);
    paint(buildings,el("contact").checked ? diagnostic : el("white").checked ? neutral : brick);
    el("key").hidden = !el("contact").checked;
    draw();
  };
  el("show").onchange = el("white").onchange = updateLayers;
  status.textContent = "Caricamento dei volumi…";
  try {
    buildings = (await loader.loadAsync("buildings.glb")).scene;
    scene.add(buildings);
    updateLayers();
    status.textContent = "";
    canvas.dataset.ready = "true";

    // Read the face table only when a user taps a building. The GLB and table
    // must come from the same model.py run. No semantic join is inferred.
    let startPoint, table, highlight, sequence = 0;
    if (data.foundations) {
      el("diagnostic").hidden = false;
      const toggle = el("contact");
      toggle.onchange = async () => {
        toggle.disabled = true;
        try {
          table ??= fetch("pick.json").then(res => res.json());
          const lookup = await table;
          buildings.traverse(obj => {
            if (!obj.isMesh || obj.geometry.attributes.color) return;
            const geom = obj.geometry;
            const rgb = new Float32Array(geom.attributes.position.count * 3);
            const records = lookup[obj.name];
            records.forEach(([first,,,,state], i) => {
              const end = records[i+1]?.[0] ?? geom.index.count / 3;
              const tint = new T.Color(state === "adapted" ? 0x008889 : state === "within" ? 0xdddcd6 : 0xfb641c);
              for (let j=first*3; j<end*3; j++) tint.toArray(rgb,geom.index.getX(j)*3);
            });
            geom.setAttribute("color",new T.BufferAttribute(rgb,3));
          });
        } catch {
          toggle.checked=false;
          table=null;
          feature.textContent="Diagnostica non disponibile";
        } finally {
          toggle.disabled=false;
          updateLayers();
        }
      };
    }
    const accent = new T.MeshBasicMaterial({
      color:0xb54a21, side:T.DoubleSide, polygonOffset:true,
      polygonOffsetFactor:-1, polygonOffsetUnits:-2
    });
    clearSelection = () => {
      sequence++;
      feature.textContent = "";
      if (highlight) {
        highlight.removeFromParent();
        highlight.geometry.dispose();
        highlight = null;
        draw();
      }
    };
    canvas.addEventListener("pointerdown", e => {
      startPoint = e.isPrimary && e.button === 0 ? [e.clientX,e.clientY] : null;
    });
    canvas.addEventListener("pointerup", async e => {
      if (!startPoint || !buildings.visible ||
          Math.hypot(e.clientX-startPoint[0], e.clientY-startPoint[1]) > 5) return;
      clearSelection();
      const request = sequence;
      const ray = new T.Raycaster();
      ray.setFromCamera({x:e.clientX/innerWidth*2-1, y:1-e.clientY/innerHeight*2},camera);
      const hit = ray.intersectObjects([buildings,land],true)[0];
      if (!hit || hit.object.material === colored || hit.object.parent === land) return;
      try {
        feature.textContent = "Lettura della scheda…";
        table ??= fetch("pick.json").then(res => res.json());
        const records = (await table)[hit.object.name];
        if (sequence !== request) return;
        if (!records) throw Error("Tassello sconosciuto");
        const index = records.findLastIndex(row => row[0] <= hit.faceIndex);
        const [first,id,height,source,state] = records[index];
        const original = hit.object.geometry;
        const end = records[index+1]?.[0] ?? original.index.count / 3;
        const subset = new T.BufferGeometry();
        subset.setAttribute("position",original.attributes.position);
        subset.setIndex(original.index);
        subset.setDrawRange(first*3,(end-first)*3);
        highlight = new T.Mesh(subset,accent);
        highlight.applyMatrix4(hit.object.matrixWorld);
        scene.add(highlight);
        draw();
        feature.textContent = id + " · Altezza indicativa " + fmt(Math.round(height*10)/10) +
          " m · " + (source === "estimated" ? "Stima EUBUCCO" : source + " via EUBUCCO") + (state ? " · " + foundation[state] : "");
      } catch {
        table = null;
        if (sequence === request) feature.textContent = "Scheda non disponibile";
      }
    });
  } catch (error) {
    console.error(error);
    status.textContent = "Volumi non disponibili";
    el("show").checked = false;
    el("show").disabled = true;
  }
}
start().catch(error => {
  console.error(error);
  status.textContent = "Impossibile caricare il modello. Verifica gli artefatti e il server locale.";
});
