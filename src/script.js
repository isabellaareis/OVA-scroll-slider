
document.addEventListener("DOMContentLoaded", () => {
  console.log("JS carregou");

  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* --------------------
     Lenis — scroll super suave
  -------------------- */
  const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    smoothWheel: true,
    smoothTouch: false,
    wheelMultiplier: 0.75,
  });

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  /* --------------------
     Slides
  -------------------- */
  const slides = [
    {
      title:
        "Sob o zumbido suave dos postes de luz, ela observa o mundo ondular através do vidro, sua expressão calma refletida nos fragmentos de luz que se dispersam.",
      image: "assets/img-1.jpg",
    },
    {
      title:
        "Um carro corta o deserto, a sombra perseguindo o vento enquanto nuvens de poeira se elevam atrás, transformando o horizonte em ouro e trovão.",
      image: "assets/img-2.jpg",
    },
    {
      title:
        "Reflexos ondulam em rostos espelhados, cada um um fragmento de identidade, preso entre a rebeldia, a dúvida e o silêncio do pensamento.",
      image: "assets/img-3.jpg",
    },
    {
      title:
        "Uma luz suave invade as janelas do café enquanto a manhã se instala na madeira e no metal, capturando o ritmo da tranquila rotina humana.",
      image: "assets/img-4.jpg",
    },
    {
      title:
        "Cada saque se torna uma batalha entre concentração e instinto, o movimento fluindo como ritmo enquanto a quadra se torna indistinta sob a luz do sol.",
      image: "assets/img-5.jpg",
    },
    {
      title:
        "Uma luz âmbar inunda o palco enquanto guitarras ressoam em meio à fumaça e às sombras, onde música e movimento se fundem em pura energia.",
      image: "assets/img-6.jpg",
    },
    {
      title:
        "A poeira levanta a cada passo, enquanto o suor brilha sob os holofotes, cada passo o aproximando da vitória, da garra e da pura determinação.",
      image: "assets/img-7.jpg",
    },
  ];

  /* --------------------
     DOM
  -------------------- */
  const slider = document.querySelector(".slider");
  const sliderImages = document.querySelector(".slider-images");
  const sliderTitle = document.querySelector(".slider-title");
  const sliderIndices = document.querySelector(".slider-indices");
  const progressBar = document.querySelector(".slider-progress");

  if (!slider || !sliderImages || !sliderTitle || !sliderIndices) {
    console.error("Algum elemento do slider não foi encontrado");
    return;
  }

  let activeSlide = 0;
  let currentSplit = null;

  /* --------------------
     Indicators
  -------------------- */
  function createIndicators() {
    sliderIndices.innerHTML = "";

    slides.forEach((_, i) => {
      const el = document.createElement("p");
      el.innerHTML = `
        <span class="marker"></span>
        <span class="index">${String(i + 1).padStart(2, "0")}</span>
      `;
      sliderIndices.appendChild(el);

      gsap.set(el.querySelector(".index"), {
        opacity: i === 0 ? 1 : 0.35,
      });

      gsap.set(el.querySelector(".marker"), {
        scaleX: i === 0 ? 1 : 0,
      });
    });
  }

  /* --------------------
     Image animation (mais fluida)
  -------------------- */
  function animateImage(index) {
    const img = document.createElement("img");
    img.src = slides[index].image;
    img.alt = `Slide ${index + 1}`;

    gsap.set(img, {
      opacity: 0,
      scale: 1.15,
    });

    sliderImages.appendChild(img);

    gsap.to(img, {
      opacity: 1,
      scale: 1,
      duration: 1.6,
      ease: "expo.out",
      overwrite: "auto",
    });

    const images = sliderImages.querySelectorAll("img");
    if (images.length > 2) images[0].remove();
  }

  /* --------------------
     Title animation (SEM travada)
  -------------------- */
  function animateTitle(index) {
    if (currentSplit) currentSplit.revert();

    sliderTitle.innerHTML = `<h1>${slides[index].title}</h1>`;

    // pequeno delay = remove micro-freeze
    gsap.delayedCall(0.05, () => {
      currentSplit = new SplitText(sliderTitle.querySelector("h1"), {
        type: "lines",
        linesClass: "line",
      });

      gsap.fromTo(
        currentSplit.lines,
        {
          yPercent: 110,
          opacity: 0,
        },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.4,
          stagger: 0.08,
          ease: "expo.out",
          overwrite: "auto",
        }
      );
    });
  }

  /* --------------------
     Indicators animation
  -------------------- */
  function animateIndicators(index) {
    sliderIndices.querySelectorAll("p").forEach((el, i) => {
      gsap.to(el.querySelector(".index"), {
        opacity: i === index ? 1 : 0.35,
        duration: 0.25,
      });

      gsap.to(el.querySelector(".marker"), {
        scaleX: i === index ? 1 : 0,
        duration: 0.25,
        ease: "power2.out",
      });
    });
  }

  /* --------------------
     Change slide
  -------------------- */
 function changeSlide(index) {
  if (index === activeSlide) return;

  activeSlide = index;

  gsap.delayedCall(0.12, () => {
    animateImage(index);
    animateTitle(index);
    animateIndicators(index);
  });
}


  /* --------------------
     INIT
  -------------------- */
  createIndicators();
  animateImage(0);
  animateTitle(0);
  animateIndicators(0);

  /* --------------------
     ScrollTrigger
  -------------------- */
  ScrollTrigger.create({
    trigger: slider,
    start: "top top",
    end: `+=${window.innerHeight * slides.length}`,
    scrub: 1.6,
    pin: true,
    onUpdate: (self) => {
      const snap = 1 / slides.length;
      const snappedProgress = gsap.utils.snap(snap, self.progress);

      const index = Math.min(
        slides.length - 1,
        Math.round(snappedProgress / snap)
      );


      changeSlide(index);

      gsap.set(progressBar, {
        scaleY: self.progress,
      });
    },
  });

  window.addEventListener("resize", () => ScrollTrigger.refresh());
});
