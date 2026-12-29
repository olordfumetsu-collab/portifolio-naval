import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js";

const canvas = document.querySelector("#yacht-canvas");
const root = document.querySelector("#yacht-experience");

if (!canvas || !root) {
    throw new Error("Elementos da experiencia nao encontrados.");
}

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x101820, 0.018);

const camera = new THREE.PerspectiveCamera(38, 1, .1, 150);
camera.position.set(14, 8, 19);

scene.add(new THREE.HemisphereLight(0xc4d2dc, 0x15100c, 1.8));

const sunlight = new THREE.DirectionalLight(0xffdfb4, 3);
sunlight.position.set(-8, 12, 9);
scene.add(sunlight);

const bronzeLight = new THREE.PointLight(0xc69a65, 75, 40);
bronzeLight.position.set(8, 5, -6);
scene.add(bronzeLight);

const yacht = new THREE.Group();
scene.add(yacht);

const material = (color, roughness=.4, metalness=.2) =>
    new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
    });

const hullMaterial = material(0x10171c, .24, .75);
const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x314957,
    roughness: .12,
    metalness: .3,
    transparent: true,
    opacity: .72
});
const walnut = material(0x382318, .32, .12);
const walnutLight = material(0x65432c, .35, .1);
const bronze = material(0xb18a57, .25, .8);
const dark = material(0x1c2022, .5, .15);
const upholstery = material(0xc9c0b2, .65, .05);

function createBox(parent, name, dimensions, position, mat, reveal=null) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(...dimensions),
        mat
    );

    mesh.name = name;
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    if (reveal !== null) {
        mesh.visible = false;
        mesh.userData.revealAt = reveal;
        mesh.userData.baseY = 1;
        mesh.scale.y = .001;
        animatedObjects.push(mesh);
    }

    parent.add(mesh);
    return mesh;
}

const animatedObjects = [];

// Casco provisório: geometria de estudo, substituível por modelo Blender.
const hull = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32),
    hullMaterial
);

hull.name = "Yacht hull";
hull.scale.set(1.35, .55, 7.8);
hull.position.y = 1.65;
hull.castShadow = true;
yacht.add(hull);

// Convés principal e superestrutura.
createBox(yacht, "Main deck", [2.6,.16,13], [0,2.35,0], walnut);
createBox(yacht, "Upper deck", [1.9,.14,10], [0,4.1,-.2], dark);
createBox(yacht, "Roof", [1.65,.12,8], [0,5.1,-.3], hullMaterial);

// Janelas panorâmicas.
for (let z=-5; z<=5; z+=1.5) {
    createBox(yacht, "Panoramic glass",
        [.04,.65,1.15], [1.1,3.25,z], glassMaterial);

    createBox(yacht, "Bronze window frame",
        [.06,.045,1.18], [1.12,3.61,z], bronze);
}

// Água.
const water = new THREE.Mesh(
    new THREE.PlaneGeometry(90,90),
    material(0x101d25,.22,.55)
);

water.rotation.x = -Math.PI/2;
water.position.y = .9;
scene.add(water);

// Interior.
const interior = new THREE.Group();
yacht.add(interior);

const floor = createBox(
    interior, "Interior floor",
    [2.05,.12,10.8], [0,2.5,0], walnutLight, .36
);

const ceiling = createBox(
    interior, "Interior ceiling",
    [2.05,.1,9.5], [0,4.05,0], dark, .48
);

createBox(
    interior, "Port wall",
    [.09,1.3,9.8], [1,3.3,0], walnut, .43
);

createBox(
    interior, "Starboard wall",
    [.09,1.3,9.8], [-1,3.3,0], walnut, .43
);

// Marcenaria e componentes de mobiliario.
createBox(
    interior, "Main navigation console",
    [1.5,.8,1.5], [0,3.0,-2.4], walnut, .57
);

createBox(
    interior, "Console top",
    [1.65,.1,1.6], [0,3.45,-2.4], bronze, .62
);

createBox(
    interior, "Drawer module",
    [.7,.55,.7], [.15,3.05,-1.35], walnutLight, .68
);

createBox(
    interior, "Port cabinet",
    [.65,.9,1.0], [.55,3.0,1.1], walnut, .73
);

createBox(
    interior, "Starboard cabinet",
    [.65,.9,1.0], [-.55,3.0,1.1], walnut, .76
);

createBox(
    interior, "Dining table",
    [1.05,.1,1.15], [0,3.1,3.0], walnutLight, .81
);

createBox(
    interior, "Dining pedestal",
    [.18,.48,.18], [0,2.8,3.0], bronze, .81
);

createBox(
    interior, "Sofa base",
    [1.65,.3,.8], [0,2.8,4.6], dark, .87
);

createBox(
    interior, "Sofa cushion",
    [1.58,.2,.74], [0,3.05,4.6], upholstery, .91
);

// Iluminacao interna.
const interiorLights = [];

for (const z of [-3,-1,1,3,4.5]) {
    const light = new THREE.PointLight(0xffc58b, 0, 3.5);
    light.position.set(0,3.8,z);
    interior.add(light);
    interiorLights.push(light);
}

const steps = [
    {
        pt: ["LV28 — Conceito", "Apresentação da concepção e identidade da embarcação."],
        en: ["LV28 — Concept", "Presentation of the vessel's concept and identity."],
        it: ["LV28 — Concezione", "Presentazione del concetto e dell'identità dell'imbarcazione."]
    },
    {
        pt: ["Arquitetura Naval", "Exploração da forma, proporções e organização da embarcação."],
        en: ["Naval Architecture", "Exploration of the vessel's form, proportions and layout."],
        it: ["Architettura Navale", "Esplorazione della forma, delle proporzioni e dell'organizzazione dell'imbarcazione."]
    },
    {
        pt: ["Desenvolvimento Técnico", "Modelagem tridimensional e desenvolvimento dos elementos do projeto."],
        en: ["Technical Development", "3D modeling and development of the project's elements."],
        it: ["Sviluppo Tecnico", "Modellazione tridimensionale e sviluppo degli elementi del progetto."]
    },
    {
        pt: ["Componentes e Interiores", "Apresentação de mobiliário, componentes e soluções de interiores."],
        en: ["Components and Interiors", "Presentation of furniture, components and interior solutions."],
        it: ["Componenti e Interni", "Presentazione di arredi, componenti e soluzioni per gli interni."]
    },
    {
        pt: ["Desenvolvimento Integrado", "Integração entre design, documentação técnica e estudos de fabricação."],
        en: ["Integrated Development", "Integration of design, technical documentation and manufacturing studies."],
        it: ["Sviluppo Integrato", "Integrazione tra design, documentazione tecnica e studi di produzione."]
    }
];

let progress = 0;
let target = 0;

function clamp(value) {
    return Math.max(0,Math.min(1,value));
}

function updateScroll() {
    const rect = root.getBoundingClientRect();
    const distance = root.offsetHeight - innerHeight;

    target = clamp(-rect.top / Math.max(distance,1));
}

window.addEventListener("scroll",updateScroll,{passive:true});
window.addEventListener("resize",updateScroll);
updateScroll();

function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
}

new ResizeObserver(resize).observe(canvas);
resize();

function render() {
    requestAnimationFrame(render);

    progress += (target-progress)*.075;

    const p = progress;

    // Percurso da camera: exterior -> aproximacao -> interior.
    const exterior = new THREE.Vector3(14,8,19);
    const approach = new THREE.Vector3(7,5,9);
    const entrance = new THREE.Vector3(0,3.7,1.5);
    const interiorView = new THREE.Vector3(-.3,3.6,4.6);

    if (p < .25) {
        camera.position.copy(
            exterior.clone().lerp(approach,p/.25)
        );
    } else if (p < .55) {
        camera.position.copy(
            approach.clone().lerp(entrance,(p-.25)/.30)
        );
    } else {
        camera.position.copy(
            entrance.clone().lerp(interiorView,(p-.55)/.45)
        );
    }

    const look = new THREE.Vector3(0,2.6,0)
        .lerp(new THREE.Vector3(0,3.1,2.5),clamp((p-.2)/.5));

    camera.lookAt(look);

    // Revelacao gradual do interior.
    interior.visible = p > .24;

    const cutaway = clamp((p-.25)/.3);

    hull.material.transparent = true;
    hull.material.opacity = 1-cutaway*.82;
    hull.material.depthWrite = cutaway < .8;

    for (const object of animatedObjects) {
        const amount = clamp((p-object.userData.revealAt)/.11);

        object.visible = amount > .01;
        object.scale.y = Math.max(.001,amount);
    }

    interiorLights.forEach(light => {
        light.intensity = clamp((p-.55)/.3)*2.5;
    });

    yacht.rotation.y = Math.sin(performance.now()*.0002)*.008;

    const stage = Math.min(4,Math.floor(p*5));

    document.querySelector("#yacht-number").textContent =
        `0${stage+1} / 05`;

    const language = document.documentElement.lang === "it" ? "it" : document.documentElement.lang === "en" ? "en" : "pt";
    document.querySelector("#yacht-title").textContent = steps[stage][language][0];

    document.querySelector("#yacht-description").textContent = steps[stage][language][1];

    document.querySelector(".yacht-intro").style.opacity =
        String(1-clamp(p/.23));

    renderer.render(scene,camera);
}

render();

setTimeout(() => {
    document.querySelector("#yacht-loading")?.classList.add("hidden");
},1200);

