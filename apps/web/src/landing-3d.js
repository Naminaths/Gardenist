import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { hover, press } from 'motion';
import { animate } from 'motion/mini';

gsap.registerPlugin(ScrollTrigger);

const zoneNotes = {
    soil: 'Probe membaca kelembaban di sekitar akar.',
    tank: 'Sensor tangki membaca persediaan air di penampung.',
    hum: 'Sensor udara membaca kelembaban di sekitar tanaman.'
};

const deviceNames = {
    pump: 'Pompa air',
    mist: 'Mist maker',
    uv: 'Lampu UV',
    buzzer: 'Alarm buzzer'
};

function mountGardenModel(root, signal) {
    const model = root.querySelector('[data-landing-garden]');
    if (!model) return;

    const zones = model.querySelectorAll('[data-landing-zone]');
    const note = model.querySelector('[data-landing-zone-note]');
    let selectedZone = model.querySelector('[data-landing-zone][aria-pressed="true"]')?.dataset.landingZone ?? 'soil';
    let scene;

    function selectZone(zone) {
        selectedZone = zone;
        zones.forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.landingZone === zone));
        });
        if (note.textContent !== zoneNotes[zone]) note.textContent = zoneNotes[zone];
        scene?.selectSensor(zone);
    }

    zones.forEach(button => {
        button.addEventListener('click', () => selectZone(button.dataset.landingZone), { signal });
    });
    selectZone(selectedZone);

    async function loadScene() {
        try {
            const { mountDashboardGarden } = await import('./dashboard-garden-scene.js');
            if (signal.aborted) return;
            scene = mountDashboardGarden(model);
            scene?.selectSensor(selectedZone);
        } catch (error) {
            if (!signal.aborted) console.warn('Model kebun 3D tidak dapat dimuat:', error);
        }
    }

    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        loadScene();
    }, { rootMargin: '80px' });

    observer.observe(model);
    signal.addEventListener('abort', () => {
        observer.disconnect();
        scene?.dispose();
    }, { once: true });
}

function mountSimulator(root, signal) {
    const slider = root.querySelector('#demo-soil-slider');
    const reading = root.querySelector('#demo-soil-val');
    const soilStatus = root.querySelector('#demo-soil-status');
    const pumpStatus = root.querySelector('#demo-auto-pump-badge');
    const fill = root.querySelector('#demo-soil-bar');
    const presets = root.querySelectorAll('[data-soil-preset]');
    const deviceStatus = root.querySelector('#demo-pump-status');
    const min = Number(slider.min);
    const max = Number(slider.max);

    function updateSoil() {
        const value = slider.valueAsNumber;
        const dry = value < 40;
        const wet = value > 65;
        const condition = dry ? 'dry' : wet ? 'wet' : 'ideal';

        reading.textContent = value + '%';
        soilStatus.textContent = dry ? 'Kering' : wet ? 'Basah' : 'Ideal';
        soilStatus.dataset.condition = condition;
        const nextPumpStatus = dry ? 'Pompa aktif' : 'Pompa siaga';
        if (pumpStatus.textContent !== nextPumpStatus) pumpStatus.textContent = nextPumpStatus;
        pumpStatus.dataset.active = String(dry);
        fill.style.width = (value - min) / (max - min) * 100 + '%';
        fill.dataset.condition = condition;
        presets.forEach(button => {
            button.setAttribute('aria-pressed', String(Number(button.dataset.soilPreset) === value));
        });
    }

    slider.addEventListener('input', updateSoil, { signal });
    presets.forEach(button => {
        button.addEventListener('click', () => {
            slider.value = button.dataset.soilPreset;
            updateSoil();
        }, { signal });
    });
    updateSoil();

    root.querySelectorAll('[data-demo-device]').forEach(button => {
        button.addEventListener('click', () => {
            const active = button.getAttribute('aria-checked') !== 'true';
            button.setAttribute('aria-checked', String(active));
            deviceStatus.textContent = deviceNames[button.dataset.demoDevice] + (active ? ' aktif.' : ' nonaktif.');
        }, { signal });
    });
}

function mountControlMotion(root) {
    const controls = root.querySelectorAll('[data-landing-motion], [data-garden-rotate], [data-landing-zone], [data-soil-preset], [data-demo-device]');
    const active = new Map();

    function animateStyle(element, property, value, duration) {
        let styles = active.get(element);
        if (!styles) {
            styles = new Map();
            active.set(element, styles);
        }

        const previous = styles.get(property);
        previous?.animation.stop();
        styles.set(property, {
            initial: previous ? previous.initial : element.style.getPropertyValue(property),
            animation: animate(element, { [property]: value }, { duration, ease: 'easeOut' })
        });
    }

    const stopHover = hover(controls, control => {
        const icon = control.querySelector('i');
        const target = icon ?? control;
        const property = icon ? 'translate' : 'filter';
        animateStyle(target, property, icon ? '0 -2px' : 'brightness(1.05)', 0.18);
        return () => animateStyle(target, property, 'none', 0.14);
    });

    const stopPress = press(controls, control => {
        const content = control.querySelector('[data-landing-motion-content], span, i');
        const target = content ?? control;
        const property = content ? 'scale' : 'opacity';
        animateStyle(target, property, content ? 0.94 : 0.8, 0.10);
        return () => animateStyle(target, property, 1, 0.15);
    });

    return () => {
        stopHover();
        stopPress();
        for (const [element, styles] of active) {
            for (const [property, { animation, initial }] of styles) {
                animation.cancel();
                if (initial) element.style.setProperty(property, initial);
                else element.style.removeProperty(property);
            }
        }
    };
}

function mountScrollMotion(root) {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
        const progress = root.querySelector('[data-landing-progress]');
        const flow = root.querySelector('#architecture');
        const track = flow?.querySelector('[data-flow-track]');
        const steps = flow?.querySelectorAll('[data-flow-step]');

        if (progress) {
            gsap.fromTo(progress, { scaleX: 0 }, {
                scaleX: 1,
                ease: 'none',
                scrollTrigger: { start: 0, end: 'max', scrub: true }
            });
        }

        if (track && steps?.length) {
            const isVertical = () => track.dataset.flowAxis === 'y' || track.offsetHeight > track.offsetWidth;
            gsap.timeline({
                scrollTrigger: { trigger: flow, start: 'clamp(top 80%)', once: true, invalidateOnRefresh: true }
            })
                .fromTo(track, { scaleX: () => Number(isVertical()), scaleY: () => Number(!isVertical()) },
                    { scaleX: 1, scaleY: 1, duration: 0.64, ease: 'power2.out' })
                .fromTo(steps, { y: 8, opacity: 0.72 },
                    { y: 0, opacity: 1, duration: 0.38, stagger: 0.09, ease: 'power2.out' }, 0);
        }

        const stopControls = mountControlMotion(root);
        const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
        observer.observe(root);
        return () => {
            stopControls();
            observer.disconnect();
        };
    });

    return () => motion.revert();
}

export function mountLanding(root) {
    const controller = new AbortController();
    mountGardenModel(root, controller.signal);
    mountSimulator(root, controller.signal);
    const stopMotion = mountScrollMotion(root);

    return () => {
        controller.abort();
        stopMotion();
    };
}
