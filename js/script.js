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

// Pon true para ver los marcadores de start y end mientras trabajas
const verMarcadores = false;

/* ---------- 1 · LA INTRO DE LA PORTADA (timeline) ---------- */
gsap.set(".cabecera, .portada", { autoAlpha: 1 });

const intro = gsap.timeline({
  defaults: { duration: 0.8, ease: "power3.out" },
});

intro
  .from(".cabecera", { yPercent: -150 })
  .from(
    ".click-letra",
    { yPercent: 110, autoAlpha: 0, stagger: 0.07, duration: 1.1 },
    "-=0.4",
  )
  .from(
    ".portada-modelo",
    { autoAlpha: 0, scale: 0.85, y: 40, duration: 1.2 },
    "-=0.8",
  )
  .from(".linea-texto", { yPercent: 110, stagger: 0.1 }, "-=0.9")
  .from(".portada-datos", { autoAlpha: 0, y: 12, stagger: 0.1 }, "-=0.6")
  .from(".portada-pie", { autoAlpha: 0, y: 20 }, "-=0.6")
  .from(
    ".visor-esquina",
    { scale: 1.6, autoAlpha: 0, stagger: 0.05, duration: 0.6 },
    "-=0.8",
  );

if (reducirMovimiento) intro.progress(1); // directos al final

/* ---------- 2 · MENÚ HAMBURGUESA, CURSOR Y MODO OSCURO ---------- */

// menu hambuerguesa para el navbar
// lógica del menu (simplemente el clik en un icono)
// selección de elementos del html
let burger = document.querySelector(".burger > i");
let menu_opt = document.querySelector(".menu");
// definimos evneto click sobre le botón del menú
burger.addEventListener("click", function () {
  burger.classList.toggle("fa-bars");
  burger.classList.toggle("fa-times");
  menu_opt.classList.toggle("menu-show");
});

// extra: que el icono del menú también funcione con el teclado (Enter o espacio)
burger.addEventListener("keydown", function (e) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    burger.click();
  }
});

// ----- cursor personalizado (punto rojo) -----
$(document).mousemove(function (e) {
  $(".cursor-index").css({ left: e.clientX + "px", top: e.clientY + "px" });
});
// con "on" funciona también en botones creados desde JS
$(document).on(
  "mouseenter",
  "a, button, label, input, select, textarea, .burger > i",
  function () {
    $(".cursor-index")
      .addClass("scale-180 bg-transparent")
      .removeClass("bg-rec");
  },
);
$(document).on(
  "mouseleave",
  "a, button, label, input, select, textarea, .burger > i",
  function () {
    $(".cursor-index")
      .removeClass("scale-180 bg-transparent")
      .addClass("bg-rec");
  },
);

// ----- modo claro / oscuro (se recuerda al volver a entrar) -----
$("#btn-tema").on("click", function () {
  const oscuro = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("tema", oscuro ? "oscuro" : "claro");
  } catch (e) {}
});
/* ---------- 3 · ANIMACIONES CON EL SCROLL (solo si no se pide reducir el movimiento) ---------- */
if (!reducirMovimiento) {
  /* 3.4 · Cada modelo 3D entra flotando y luego sus etiquetas */
  gsap.utils.toArray(".capitulo-figura").forEach((figura) => {
    const entrada = gsap.timeline({
      scrollTrigger: {
        trigger: figura,
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
    });

    entrada
      .from(figura.querySelector("model-viewer"), {
        y: 90,
        rotation: -8,
        scale: 0.9,
        autoAlpha: 0,
        duration: 1.1,
        ease: "power3.out",
      })
      .from(
        figura.querySelectorAll(".etiqueta"),
        {
          scale: 0.6,
          autoAlpha: 0,
          stagger: 0.12,
          duration: 0.5,
          ease: "back.out(2)",
        },
        "-=0.5",
      );

    // y flota un poco mientras cruza la pantalla (scrub)
    gsap.to(figura.querySelector("model-viewer"), {
      yPercent: -8,
      ease: "none",
      scrollTrigger: {
        trigger: figura,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  gsap.utils.toArray(".capitulo-titulo").forEach((titulo) => {
    gsap.from(titulo, {
      x: 40,
      autoAlpha: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: titulo,
        start: "top 85%",
        toggleActions: "play none none reverse",
      },
    });
  });

  /* 3.5 · Analógica: las fotos que te quedan bajan con el scroll */
  const fotosRestantes = document.querySelector(".fotos-restantes");
  const carrete = { fotos: 36 };

  gsap.to(carrete, {
    fotos: 1,
    ease: "none",
    onUpdate: () => {
      fotosRestantes.textContent = Math.round(carrete.fotos);
    },
    scrollTrigger: {
      trigger: "#analogica",
      start: "top 60%",
      end: "bottom 40%",
      scrub: true,
    },
  });
}

/* ---------- 4 · PANTALLA DE CARGA DE CADA MODELO ---------- */
document.querySelectorAll("model-viewer").forEach(function (visor) {
  const carga = visor.querySelector(".carga");
  const barra = visor.querySelector(".carga-barra");

  visor.addEventListener("progress", function (e) {
    barra.style.width = e.detail.totalProgress * 100 + "%";
  });
  visor.addEventListener("load", function () {
    carga.classList.add("oculta");
    ScrollTrigger.refresh();
  });
});

/* Si el usuario pide menos movimiento: los modelos se quedan quietos */
if (reducirMovimiento) {
  document.querySelectorAll("model-viewer").forEach(function (visor) {
    visor.setAttribute("camera-controls", "");
    visor.setAttribute("camera-orbit", "-30deg 75deg 105%");
  });
}

/* ---------- 7 · Cuando termina de cargar todo, recalculamos posiciones ---------- */
window.addEventListener("load", function () {
  ScrollTrigger.refresh();
});
