/* =========================================================
   main.js · CLICK. Seis cámaras, una misma foto
   GSAP + ScrollTrigger + Lenis
   Docs: https://gsap.com/docs/v3/
   ========================================================= */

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

/* ---------- 3 · EL MENÚ (timeline en pausa: play para abrir, reverse para cerrar) ---------- */
const abrirMenu = document.querySelector("#abrir-menu");
const cerrarMenu = document.querySelector("#cerrar-menu");
const enlacesMenu = document.querySelectorAll(".menu-enlace");

const menuTl = gsap.timeline({ paused: true });

menuTl
  .set("#menu", { autoAlpha: 1 })
  .fromTo(
    "#menu",
    { clipPath: "inset(0% 0% 100% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power3.inOut" },
  )
  .from(
    ".menu-enlace",
    { yPercent: 110, stagger: 0.06, duration: 0.5, ease: "power3.out" },
    "-=0.2",
  )
  .from(".menu-pie", { autoAlpha: 0, duration: 0.4 }, "-=0.2");

function abrir() {
  menuTl.play();
  abrirMenu.setAttribute("aria-expanded", "true");
}

function cerrar() {
  menuTl.reverse();
  abrirMenu.setAttribute("aria-expanded", "false");
}

// El botón de la cabecera abre y, si ya está abierto, cierra
abrirMenu.addEventListener("click", function () {
  if (abrirMenu.getAttribute("aria-expanded") === "true") {
    cerrar();
  } else {
    abrir();
  }
});

cerrarMenu.addEventListener("click", function () {
  cerrar();
});

// Al pulsar un enlace también se cierra (Lenis se encarga de bajar con suavidad)
enlacesMenu.forEach(function (enlace) {
  enlace.addEventListener("click", function () {
    cerrar();
  });
});

// Y con la tecla Escape
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") {
    cerrar();
  }
});

/* ---------- 4 · ANIMACIONES CON EL SCROLL (solo si no se pide reducir el movimiento) ---------- */
if (!reducirMovimiento) {
  /* 4.1 · La portada fija (pin + scrub): la cámara gira, CLICK se rompe y... flash */
  const modeloPortada = document.querySelector("#modelo-portada");
  const orbita = { giro: -38, inclinacion: 76, distancia: 105 };

  const portada = gsap.timeline({
    scrollTrigger: {
      trigger: ".portada",
      start: "top top",
      end: "+=140%",
      pin: true,
      scrub: 1,
    },
  });

  portada
    .to(
      orbita,
      {
        giro: 32,
        inclinacion: 70,
        distancia: 96,
        ease: "none",
        // GSAP anima cualquier número de un objeto: lo pasamos al modelo 3D
        onUpdate: () => {
          modeloPortada.cameraOrbit =
            orbita.giro +
            "deg " +
            orbita.inclinacion +
            "deg " +
            orbita.distancia +
            "%";
        },
      },
      0,
    )
    .to(
      ".click-letra",
      {
        yPercent: (i) => (i % 2 ? -30 : 30),
        xPercent: (i) => (i - 2) * 35,
        autoAlpha: 0.12,
        ease: "none",
      },
      0,
    )
    .to(".visor", { scale: 0.9, ease: "none" }, 0)
    .to(
      ".portada-titulo, .portada-pie, .portada-datos",
      { autoAlpha: 0, y: -40, ease: "none", duration: 0.4 },
      0.35,
    )
    .to(".portada-flash", { autoAlpha: 1, duration: 0.06, ease: "none" }, 0.9)
    .to(".portada-flash", { autoAlpha: 0, duration: 0.12, ease: "none" });

  /* 4.2 · Las cifras cuentan desde 0 (once: true) */
  gsap.utils.toArray(".contador").forEach((contador) => {
    const numero = { valor: 0 };

    function pintar() {
      contador.textContent = Math.round(numero.valor);
    }

    gsap.to(numero, {
      valor: contador.dataset.valor,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: pintar,
      scrollTrigger: {
        trigger: contador,
        start: "top 90%",
        once: true,
      },
    });
  });

  /* 4.3 · El índice: el título y las tarjetas entran (toggleActions) */
  gsap.from(".titulo-indice", {
    yPercent: 40,
    autoAlpha: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: "#indice",
      start: "top 75%",
      toggleActions: "play none none reverse",
    },
  });

  gsap.from(".tarjeta-indice", {
    y: 70,
    autoAlpha: 0,
    rotation: () => gsap.utils.random(-4, 4),
    duration: 0.8,
    ease: "back.out(1.4)",
    stagger: 0.08,
    scrollTrigger: {
      trigger: "#indice ol",
      start: "top 85%",
      toggleActions: "play none none reverse",
    },
  });

  /* 4.4 · Cada cámara entra flotando y luego sus etiquetas (una ScrollTrigger por elemento) */
  gsap.utils.toArray(".capitulo-figura").forEach((figura) => {
    const entrada = gsap.timeline({
      scrollTrigger: {
        trigger: figura,
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
    });

    entrada
      .from(figura.querySelector("img"), {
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
    gsap.to(figura.querySelector("img"), {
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

  /* 4.5 · Analógica: las fotos que te quedan bajan con el scroll */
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

  /* 4.6 · Instantánea (pin + scrub): la foto sale y se revela */
  const esEscritorio = () => window.innerWidth >= 768;

  const revelado = gsap.timeline({
    scrollTrigger: {
      trigger: ".escena-polaroid",
      start: "top top",
      end: "+=170%",
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });

  revelado
    .from(".polaroid-camara", {
      y: 60,
      scale: 0.9,
      ease: "power2.out",
      duration: 0.4,
    })
    .from(
      ".polaroid",
      { yPercent: -60, autoAlpha: 0, ease: "none", duration: 1 },
      0.2,
    )
    .from(
      ".paso-polaroid:nth-child(1)",
      { autoAlpha: 0, x: -20, duration: 0.3 },
      0.3,
    )
    .to(".polaroid", {
      x: () => (esEscritorio() ? 280 : 0),
      y: () => (esEscritorio() ? -160 : 0),
      rotation: () => (esEscritorio() ? 6 : -4),
      ease: "power1.inOut",
      duration: 1,
    })
    .to(
      ".polaroid-camara",
      {
        x: () => (esEscritorio() ? -120 : 0),
        autoAlpha: () => (esEscritorio() ? 1 : 0.25),
        duration: 1,
      },
      "<",
    )
    .fromTo(
      ".polaroid img",
      { filter: "brightness(0.15) sepia(1) contrast(0.6) blur(8px)" },
      {
        filter: "brightness(1) sepia(0) contrast(1) blur(0px)",
        ease: "none",
        duration: 1.4,
      },
      "<",
    )
    .from(
      ".paso-polaroid:nth-child(2)",
      { autoAlpha: 0, x: -20, duration: 0.3 },
      "<0.2",
    )
    .from(
      ".paso-polaroid:nth-child(3)",
      { autoAlpha: 0, x: -20, duration: 0.3 },
      "-=0.4",
    )
    .from(".polaroid-texto", { autoAlpha: 0, duration: 0.3 }, "-=0.2");

  /* 4.7 · Réflex (pin + scrub): el espejo sube, se abre el obturador y ¡clac! */
  const rayoVisor = document.querySelector(".esq-rayo--visor");
  const rayoSensor = document.querySelector(".esq-rayo--sensor");
  const largoVisor = rayoVisor.getTotalLength();
  const largoSensor = rayoSensor.getTotalLength();

  // Los rayos empiezan "sin dibujar": la línea discontinua del tamaño del rayo, desplazada entera
  gsap.set(rayoVisor, {
    strokeDasharray: largoVisor,
    strokeDashoffset: largoVisor,
  });
  gsap.set(rayoSensor, {
    strokeDasharray: largoSensor,
    strokeDashoffset: largoSensor,
    opacity: 1,
  });
  gsap.set(".paso-reflex", { autoAlpha: 0.25 });

  const espejo = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".diagrama-reflex",
      start: "top top",
      end: "+=220%",
      pin: true,
      scrub: 1,
    },
  });

  espejo
    // 1 · la luz va al visor
    .to(".paso-reflex:nth-child(1)", { autoAlpha: 1, duration: 0.2 })
    .to(rayoVisor, { strokeDashoffset: 0, duration: 1 }, "<")
    .to(".esq-pupila", { fill: "#f4c21b", duration: 0.2 })
    // 2 · el espejo sube (gira sobre su bisagra) y el visor se queda negro
    .to(
      ".paso-reflex:nth-child(1)",
      { autoAlpha: 0.25, duration: 0.2 },
      "+=0.3",
    )
    .to(".paso-reflex:nth-child(2)", { autoAlpha: 1, duration: 0.2 }, "<")
    .to(
      ".esq-espejo",
      { rotation: 45, svgOrigin: "420 225", duration: 0.5, ease: "power2.in" },
      "<",
    )
    .to(rayoVisor, { opacity: 0, duration: 0.2 }, "<0.2")
    .to(".esq-pupila", { fill: "#85837e", duration: 0.2 }, "<")
    .fromTo(
      ".esq-clac",
      { opacity: 0, scale: 0.6, svgOrigin: "500 205" },
      { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)" },
      "<0.2",
    )
    // 3 · se abre el obturador y la luz llega al sensor
    .to(
      ".paso-reflex:nth-child(2)",
      { autoAlpha: 0.25, duration: 0.2 },
      "+=0.2",
    )
    .to(".paso-reflex:nth-child(3)", { autoAlpha: 1, duration: 0.2 }, "<")
    .to(".esq-cortinilla--1", { y: -62, duration: 0.3 }, "<")
    .to(".esq-cortinilla--2", { y: 62, duration: 0.3 }, "<")
    .to(rayoSensor, { strokeDashoffset: 0, duration: 0.8 }, "<0.1")
    .to(".esq-sensor", { fill: "#ff4a1c", duration: 0.2 }, "-=0.1")
    .to(".esq-clac", { opacity: 0, duration: 0.2 }, "<")
    // y vuelta a empezar: cortinillas cerradas y espejo abajo
    .to(
      ".esq-cortinilla--1, .esq-cortinilla--2",
      { y: 0, duration: 0.3 },
      "+=0.2",
    )
    .to(rayoSensor, { opacity: 0, duration: 0.2 }, "<")
    .to(
      ".esq-espejo",
      { rotation: 0, svgOrigin: "420 225", duration: 0.4 },
      "<",
    );

  /* 4.8 · Comparativa: scroll horizontal */
  const pista = document.querySelector(".comparativa-pista");
  const recorrido = () => pista.scrollWidth - window.innerWidth;

  const horizontal = gsap.to(pista, {
    x: () => -recorrido(),
    ease: "none",
    scrollTrigger: {
      trigger: "#comparativa",
      start: "top top",
      end: () => "+=" + recorrido(),
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });

  // Dentro del horizontal: cada cámara y sus barras crecen al entrar (containerAnimation)
  gsap.utils
    .toArray(".panel-comparativa:not(.panel-comparativa--intro)")
    .forEach((panel) => {
      gsap.from(panel.querySelector("img"), {
        scale: 0.6,
        rotation: -10,
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: {
          trigger: panel,
          containerAnimation: horizontal,
          start: "left 95%",
          end: "left 55%",
          scrub: true,
        },
      });

      gsap.from(panel.querySelectorAll(".barra-relleno"), {
        scaleX: 0,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: {
          trigger: panel,
          containerAnimation: horizontal,
          start: "left 85%",
          end: "left 40%",
          scrub: true,
        },
      });
    });
}
