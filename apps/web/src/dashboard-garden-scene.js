import {
    BoxGeometry, BufferGeometry, CylinderGeometry, DirectionalLight, ExtrudeGeometry,
    Float32BufferAttribute, Group, HemisphereLight, Mesh, MeshStandardMaterial,
    OrthographicCamera, PCFShadowMap, PlaneGeometry, Scene, ShadowMaterial, Shape,
    TorusGeometry, WebGLRenderer, DoubleSide
} from 'three';

function roundedSlab(width, depth, height, radius) {
    const x = width / 2;
    const z = depth / 2;
    const outline = new Shape();
    outline.moveTo(-x + radius, -z);
    outline.lineTo(x - radius, -z);
    outline.quadraticCurveTo(x, -z, x, -z + radius);
    outline.lineTo(x, z - radius);
    outline.quadraticCurveTo(x, z, x - radius, z);
    outline.lineTo(-x + radius, z);
    outline.quadraticCurveTo(-x, z, -x, z - radius);
    outline.lineTo(-x, -z + radius);
    outline.quadraticCurveTo(-x, -z, -x + radius, -z);

    return new ExtrudeGeometry(outline, {
        depth: height, curveSegments: 4, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 1
    }).rotateX(-Math.PI / 2);
}

function raisedLeaf() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute([
        0, 0, 0,
        0.25, 0.13, -0.17, 0.25, 0.20, 0, 0.25, 0.13, 0.17,
        0.58, 0.24, -0.23, 0.58, 0.34, 0, 0.58, 0.24, 0.23,
        0.82, 0.38, -0.13, 0.82, 0.43, 0, 0.82, 0.38, 0.13,
        1, 0.50, 0
    ], 3));
    geometry.setIndex([
        0, 1, 2, 0, 2, 3,
        1, 4, 5, 1, 5, 2, 2, 5, 6, 2, 6, 3,
        4, 7, 8, 4, 8, 5, 5, 8, 9, 5, 9, 6,
        7, 10, 8, 8, 10, 9
    ]);
    geometry.computeVertexNormals();
    return geometry;
}

function createGarden() {
    const garden = new Group();
    const material = (color, options = {}) => new MeshStandardMaterial({ color, roughness: 0.74, ...options });
    const ivory = material(0xf0f9e9);
    const frame = material(0x74ce52);
    const rim = material(0xb3e978);
    const soil = material(0x554538, { roughness: 0.98 });
    const wire = material(0x284837);
    const steel = material(0xaec8b8);
    const water = material(0x58bccc, { roughness: 0.24 });
    const leaves = [0x309d44, 0x69c744, 0xa8da55].map(color => material(color, { side: DoubleSide }));
    const leaf = raisedLeaf();

    function place(geometry, surface, x, y, z, parent = garden) {
        const part = new Mesh(geometry, surface);
        part.position.set(x, y, z);
        part.castShadow = true;
        part.receiveShadow = true;
        parent.add(part);
        return part;
    }

    const slab = (width, depth, height, radius, surface, x, y, z) =>
        place(roundedSlab(width, depth, height, radius), surface, x, y, z);
    const box = (width, height, depth, surface, x, y, z) =>
        place(new BoxGeometry(width, height, depth), surface, x, y, z);
    const cylinder = (top, bottom, height, surface, x, y, z) =>
        place(new CylinderGeometry(top, bottom, height, 24), surface, x, y, z);

    slab(4.95, 3.17, 0.16, 0.30, ivory, 0, 0.06, 0);
    slab(3.30, 2.43, 0.44, 0.18, frame, -0.64, 0.24, 0);
    slab(3.38, 2.51, 0.07, 0.19, rim, -0.64, 0.68, 0);
    slab(3.04, 2.17, 0.04, 0.15, soil, -0.64, 0.75, 0);
    box(1.87, 0.045, 0.052, rim, -0.78, 0.40, 1.25);

    for (const [x, z, size, facing] of [
        [-1.73, -0.59, 1.08, 0.8], [-0.76, -0.61, 0.92, 1.4], [0.24, -0.56, 1.05, 0.3],
        [-1.63, 0.48, 0.84, 0.2], [-0.58, 0.40, 1.16, 1.6]
    ]) {
        const plant = new Group();
        plant.position.set(x, 0.81, z);
        plant.scale.setScalar(size);
        plant.rotation.y = facing;
        garden.add(plant);

        for (let i = 0; i < 9; i++) {
            const core = i >= 5;
            const frond = place(leaf, leaves[(i + 1) % leaves.length], 0, core ? 0.08 : 0, 0, plant);
            frond.rotation.y = i * 2.4;
            frond.rotation.z = core ? 0.61 + (i % 3) * 0.14 : 0.18 + (i % 3) * 0.13;
            frond.scale.setScalar(core ? 0.51 + (i % 3) * 0.025 : 0.64 + (i % 3) * 0.04);
        }
    }

    cylinder(0.57, 0.52, 0.57, ivory, 1.62, 0.55, -0.34);
    cylinder(0.58, 0.58, 0.07, frame, 1.62, 0.82, -0.34);
    cylinder(0.49, 0.49, 0.038, water, 1.62, 0.865, -0.34);
    cylinder(0.18, 0.18, 0.12, wire, 1.62, 0.31, 0.17);
    box(0.69, 0.10, 0.09, wire, 1.22, 0.47, 0.34);
    box(0.10, 0.49, 0.08, steel, 0.57, 0.96, 0.72);
    box(0.23, 0.16, 0.21, wire, 0.57, 1.19, 0.72);
    box(0.14, 0.063, 0.015, rim, 0.57, 1.21, 0.826);

    cylinder(0.041, 0.05, 0.88, steel, 0.59, 1.22, -0.98);
    box(0.31, 0.19, 0.25, ivory, 0.59, 1.73, -0.98);
    box(0.19, 0.050, 0.014, wire, 0.59, 1.73, -0.846);
    const panel = box(0.43, 0.066, 0.29, wire, 0.59, 1.90, -0.98);
    panel.rotation.x = -0.30;
    const panelFace = box(0.36, 0.016, 0.22, water, 0.59, 1.94, -0.98);
    panelFace.rotation.x = panel.rotation.x;

    const locator = place(
        new TorusGeometry(0.21, 0.019, 6, 30),
        material(0xc7ff75, { emissive: 0x56a928, emissiveIntensity: 0.65 }),
        0, 0, 0
    );
    locator.rotation.x = -Math.PI / 2;
    locator.castShadow = false;

    return { garden, locator };
}

export function mountDashboardGarden(root) {
    const canvas = root.querySelector('[data-garden-canvas]');
    const rotate = root.querySelector('[data-garden-rotate]');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!context) return null;

    let renderer;
    try {
        renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    } catch {
        return null;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    const scene = new Scene();
    const camera = new OrthographicCamera(-4, 4, 2.2, -2.2, 0.1, 30);
    camera.position.set(5.2, 4.9, 7.4);
    camera.lookAt(0, 0.75, 0);

    scene.add(new HemisphereLight(0xfbfff5, 0x647568, 2.4));
    const sunlight = new DirectionalLight(0xfff8e6, 2.15);
    sunlight.position.set(-3.6, 6.5, 3.7);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(512, 512);
    sunlight.shadow.camera.left = -4.3;
    sunlight.shadow.camera.right = 4.3;
    sunlight.shadow.camera.top = 3.7;
    sunlight.shadow.camera.bottom = -3.7;
    sunlight.shadow.normalBias = 0.025;
    scene.add(sunlight);

    const ground = new Mesh(new PlaneGeometry(18, 18), new ShadowMaterial({ color: 0x2b543e, opacity: 0.16 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const { garden, locator } = createGarden();
    scene.add(garden);
    garden.rotation.y = -0.20;

    const airAnchor = [0.59, 1.60, -0.98];
    const anchors = {
        soil: [0.57, 1.32, 0.72],
        tank: [1.62, 0.92, -0.34],
        temp: airAnchor,
        hum: airAnchor,
        mq135: airAnchor,
        light: [0.59, 2.01, -0.98]
    };
    locator.position.set(...anchors.soil);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let targetAngle = garden.rotation.y;

    function render() {
        if (!context.isContextLost()) renderer.render(scene, camera);
    }

    function showCanvas(show) {
        root.classList.toggle('is-rendered', show);
        rotate.hidden = !show;
    }

    function resize() {
        const { width, height } = canvas.getBoundingClientRect();
        if (!width || !height || context.isContextLost()) return;
        const aspect = width / height;
        const halfHeight = Math.max(2.10, 3.2 / aspect);
        camera.left = -halfHeight * aspect;
        camera.right = halfHeight * aspect;
        camera.top = halfHeight;
        camera.bottom = -halfHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        render();
        showCanvas(true);
    }

    function rotateGarden() {
        cancelAnimationFrame(frame);
        targetAngle += Math.PI / 3;
        if (reduceMotion.matches) {
            garden.rotation.y = targetAngle;
            render();
            return;
        }

        const from = garden.rotation.y;
        const start = performance.now();
        function animate(now) {
            const progress = Math.min(1, (now - start) / 390);
            const eased = 1 - (1 - progress) ** 3;
            garden.rotation.y = from + (targetAngle - from) * eased;
            render();
            if (progress < 1) frame = requestAnimationFrame(animate);
        }
        frame = requestAnimationFrame(animate);
    }

    function onContextLost(event) {
        event.preventDefault();
        cancelAnimationFrame(frame);
        showCanvas(false);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    rotate.addEventListener('click', rotateGarden);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', resize);
    resize();

    return {
        selectSensor(key) {
            if (!Object.hasOwn(anchors, key)) return;
            locator.position.set(...anchors[key]);
            render();
        },
        dispose() {
            cancelAnimationFrame(frame);
            observer.disconnect();
            rotate.removeEventListener('click', rotateGarden);
            canvas.removeEventListener('webglcontextlost', onContextLost);
            canvas.removeEventListener('webglcontextrestored', resize);
            const resources = new Set();
            scene.traverse(object => {
                if (object.isMesh) {
                    resources.add(object.geometry);
                    resources.add(object.material);
                }
            });
            resources.forEach(resource => resource.dispose());
            sunlight.shadow.dispose();
            renderer.dispose();
            showCanvas(false);
        }
    };
}
