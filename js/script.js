/* ---------- 0 · PREPARAR: plugin y Lenis con un solo reloj ---------- */
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({ anchors: true }); // SIN autoRaf
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((tiempo) => lenis.raf(tiempo * 1000));
gsap.ticker.lagSmoothing(0);

// ¿El sistema pide reducir el movimiento?
const reducirMovimiento = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

/* ---------- 2 · BARRA DE PROGRESO (scrub) ---------- */
gsap.to(".barra-progreso", {
  scaleX: 1,
  ease: "none",
  scrollTrigger: {
    start: 0,
    end: "max",
    scrub: 0.3,
  },
});
