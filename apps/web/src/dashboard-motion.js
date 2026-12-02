import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { hover, press } from 'motion';
import { animate } from 'motion/mini';

gsap.registerPlugin(ScrollTrigger);

function startCardMotion(view) {
    const animations = new Map();
    const move = (element, transform, duration) => {
        animations.get(element)?.stop();
        animations.set(element, animate(element, { transform }, { duration, ease: 'easeOut' }));
    };

    const highlight = (selector, visual, transform) => hover(view.querySelectorAll(selector), element => {
        if (element.matches(':disabled') || element.querySelector('input:disabled')) return;
        const target = element.querySelector(visual);
        move(target, transform, 0.18);
        return () => move(target, 'none', 0.14);
    });

    const cleanups = [
        highlight('.garden-sensor', '.garden-sensor-reading', 'translateX(-5px)'),
        highlight('.garden-actuator', '.garden-actuator-icon', 'scale(1.14)'),
        highlight('.garden-jump', 'i', 'translateY(3px)'),
        highlight('.garden-model-rotate', 'i', 'rotate(22deg)'),
        press(view.querySelectorAll('.garden-sensor'), element => {
            move(element.querySelector('.garden-sensor-name'), 'scale(0.96)', 0.1);
            return () => move(element.querySelector('.garden-sensor-name'), 'none', 0.15);
        })
    ];

    return () => {
        cleanups.forEach(cleanup => cleanup());
        for (const [element, animation] of animations) {
            animation.cancel();
            element.style.removeProperty('transform');
        }
    };
}

export function startDashboardMotion(view) {
    const scroller = view.closest('.dashboard-content');
    const progress = document.querySelector('.dashboard-scroll-progress');
    const motion = gsap.matchMedia();

    motion.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(progress, {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
                scroller,
                start: 0,
                end: () => Math.max(1, scroller.scrollHeight - scroller.clientHeight),
                scrub: true
            }
        });

        const trend = view.querySelector('.garden-trend');
        if (trend) {
            gsap.timeline({
                defaults: { duration: 0.5, ease: 'power3.out' },
                scrollTrigger: { trigger: trend, scroller, start: 'clamp(top 82%)', once: true }
            })
                .from(trend.querySelector('.garden-trend-marker'), { scaleX: 0.2 })
                .from(trend.querySelector('.garden-chart-frame'), { y: 8, opacity: 0.82 }, 0);
        }

        const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
        observer.observe(view);
        observer.observe(scroller);
        const stopCardMotion = startCardMotion(view);
        return () => {
            stopCardMotion();
            observer.disconnect();
        };
    });

    return () => motion.revert();
}
