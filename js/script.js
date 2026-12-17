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
  /* 3.1 · La portada fija (pin + scrub): la cámara gira y CLICK se rompe */
  const visorPortada = document.querySelector("#modelo-portada");

  // Objeto "intermediario": GSAP no sabe animar la cámara de model-viewer,
  // pero sí sabe animar números. Animamos estos dos números...
  const camaraPortada = {
    giro: -60, // ángulo horizontal en grados
    distancia: 130, // distancia de la cámara en % (más = más lejos)
  };

  // ...y en cada cambio se los pasamos a la cámara del modelo
  function moverCamaraPortada() {
    visorPortada.cameraOrbit =
      camaraPortada.giro + "deg 75deg " + camaraPortada.distancia + "%";
  }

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
      camaraPortada,
      {
        giro: 300, // de -60° a 300°: una vuelta completa
        distancia: 105, // se acerca un poco
        ease: "none",
        onUpdate: moverCamaraPortada,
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
    );

  /* 3.2 · Las cifras cuentan desde 0 (once: true) */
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

  /* 3.3 · El índice: el título y las tarjetas entran (toggleActions) */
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

  /* 3.4 · Cada modelo 3D entra flotando y luego sus etiquetas (una ScrollTrigger por elemento) */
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

  /* ---------- 3.6 · BLOQUE 3D: el modelo gira y se acerca con el scroll ---------- */
  document.querySelectorAll(".bloque").forEach(function (bloque) {
    const texto = bloque.querySelector(".bloque-texto");
    const visor = bloque.querySelector("model-viewer");

    // Objeto "intermediario": GSAP no sabe animar la cámara de model-viewer,
    // pero sí sabe animar números. Animamos estos dos números...
    const camara = {
      giro: -60, // ángulo horizontal en grados
      distancia: 220, // distancia de la cámara en % (más = más lejos)
    };

    // ...y en cada cambio se los pasamos a la cámara del modelo
    function moverCamara() {
      visor.cameraOrbit = camara.giro + "deg 75deg " + camara.distancia + "%";
    }

    // 3.6a · ENTRADA: mientras el bloque sube por la pantalla, aparecen texto y modelo
    const entrada = gsap.timeline({
      scrollTrigger: {
        trigger: bloque,
        start: "top 80%", // cuando el bloque asoma por abajo...
        end: "top 20%", // ...hasta que casi llega arriba
        scrub: 1,
      },
    });
    entrada
      .from(texto, { y: 80, autoAlpha: 0 })
      .from(visor, { scale: 0.6, autoAlpha: 0 }, 0); // ", 0" = a la vez que el texto

    // 3.6b · GIRO Y ZOOM: el bloque se queda fijo y el scroll mueve la cámara
    const giro = gsap.timeline({
      scrollTrigger: {
        trigger: bloque,
        start: "top top", // empieza cuando el bloque llega arriba
        end: "+=150%", // dura 1,5 pantallas de scroll
        pin: true, // el bloque se queda fijo mientras tanto
        scrub: 1, // la animación va pegada al scroll (con 1 s de suavizado)
      },
    });

    // durante todo el tramo la cámara da una vuelta y se acerca
    giro
      .to(camara, {
        giro: 300, // de -60° a 300°: una vuelta completa
        distancia: 100, // de 220 % a 100 %: zoom
        ease: "none",
        duration: 1,
        onUpdate: moverCamara,
      })
      // en el último trozo, el texto se despide hacia arriba
      .to(texto, { y: -40, autoAlpha: 0, duration: 0.2 }, 0.8);
  });

  /* ---------- 3.7 · COMPARATIVA HORIZONTAL: pin + scrub de lado ----------
       Mientras bajas, la sección se queda fija y la pista se mueve hacia la izquierda
       todo lo que mide de más. Los valores son funciones para recalcularse al redimensionar. */
  const pista = document.querySelector(".comparativa-pista");

  function recorrido() {
    return pista.scrollWidth - window.innerWidth;
  }

  const horizontal = gsap.to(pista, {
    x: function () {
      return -recorrido();
    },
    ease: "none", // obligatorio para seguir el scroll de forma uniforme
    scrollTrigger: {
      trigger: "#comparativa",
      start: "top top",
      end: function () {
        return "+=" + recorrido();
      }, // tanto scroll vertical como recorrido horizontal
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true, // recalcular x al cambiar el tamaño de la ventana
      markers: verMarcadores,
    },
  });

  /* ---------- 3.8 · BARRA DE PROGRESO: scrub de toda la página ---------- */
  gsap.to(".barra-progreso", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: {
      start: 0, // desde arriba del todo
      end: "max", // hasta abajo del todo
      scrub: 0.3,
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
    ScrollTrigger.refresh(); // el contenido que carga tarde puede descolocar los marcadores
  });
});

/* Si el usuario pide menos movimiento: los modelos se quedan quietos
   y se pueden girar con el ratón o el dedo. */
if (reducirMovimiento) {
  document.querySelectorAll("model-viewer").forEach(function (visor) {
    visor.setAttribute("camera-controls", "");
    visor.setAttribute("camera-orbit", "-30deg 75deg 105%");
  });
}

/* ---------- 5 · MIRRORLESS: botones para comparar con la réflex ---------- */
const fotoComparar = document.querySelector("#foto-comparar");
const botonesComparar = document.querySelectorAll(".modo-comparar");

botonesComparar.forEach(function (boton) {
  boton.addEventListener("click", function () {
    botonesComparar.forEach(function (otro) {
      otro.setAttribute("aria-pressed", "false");
    });
    boton.setAttribute("aria-pressed", "true");

    fotoComparar.src = boton.dataset.foto;
    fotoComparar.alt = boton.dataset.alt;
  });
});

/* ---------- 6 · MÓVIL: modos Normal / Retrato / Filtro ---------- */
const fotoMovil = document.querySelector("#foto-movil");
const botonesMovil = document.querySelectorAll(".modo-movil");

botonesMovil.forEach(function (boton) {
  boton.addEventListener("click", function () {
    botonesMovil.forEach(function (otro) {
      otro.setAttribute("aria-pressed", "false");
    });
    boton.setAttribute("aria-pressed", "true");

    fotoMovil.src = boton.dataset.foto;
    fotoMovil.alt = boton.dataset.alt;
  });
});

/* ---------- 7 · Cuando termina de cargar todo, recalculamos posiciones ---------- */
window.addEventListener("load", function () {
  ScrollTrigger.refresh();
});
