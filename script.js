const artworks = [
  {
    title: "Echo Bloom",
    detail: "Placeholder composition",
    year: "2026",
    src: "assets/placeholders/art-01.svg",
    alt: "Abstract placeholder artwork with sweeping coral and black shapes."
  },
  {
    title: "Soft Static",
    detail: "Placeholder composition",
    year: "2026",
    src: "assets/placeholders/art-02.svg",
    alt: "Abstract placeholder artwork with a green field and circular forms."
  },
  {
    title: "Signal Thread",
    detail: "Placeholder composition",
    year: "2026",
    src: "assets/placeholders/art-03.svg",
    alt: "Abstract placeholder artwork with curved blue ribbons and a grid."
  },
  {
    title: "Night Paper",
    detail: "Placeholder composition",
    year: "2026",
    src: "assets/placeholders/art-04.svg",
    alt: "Abstract placeholder artwork with monochrome forms and a central red accent."
  },
  {
    title: "Sun Room",
    detail: "Placeholder composition",
    year: "2026",
    src: "assets/placeholders/art-05.svg",
    alt: "Abstract placeholder artwork with warm gold blocks and soft curves."
  }
];

const placements = {
  "-2": {
    xDesktop: -520,
    xMobile: -260,
    z: -240,
    rotateY: 56,
    scale: 0.8,
    opacity: 0.2,
    blur: 2,
    zIndex: 1
  },
  "-1": {
    xDesktop: -300,
    xMobile: -165,
    z: -70,
    rotateY: 45,
    scale: 0.92,
    opacity: 0.72,
    blur: 0,
    zIndex: 3
  },
  "0": {
    xDesktop: 0,
    xMobile: 0,
    z: 110,
    rotateY: 0,
    scale: 1,
    opacity: 1,
    blur: 0,
    zIndex: 5
  },
  "1": {
    xDesktop: 300,
    xMobile: 165,
    z: -70,
    rotateY: -45,
    scale: 0.92,
    opacity: 0.72,
    blur: 0,
    zIndex: 3
  },
  "2": {
    xDesktop: 520,
    xMobile: 260,
    z: -240,
    rotateY: -56,
    scale: 0.8,
    opacity: 0.2,
    blur: 2,
    zIndex: 1
  }
};

const carousel = document.querySelector("[data-carousel]");

if (carousel) {
  const track = carousel.querySelector("[data-carousel-track]");
  const counter = carousel.querySelector("[data-carousel-count]");
  const previousButton = carousel.querySelector("[data-carousel-prev]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  const intervalMs = Number(carousel.dataset.interval || 4200);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let activeIndex = 0;
  let autoplayId = null;

  function wrapIndex(index) {
    return (index + artworks.length) % artworks.length;
  }

  function getRelativePosition(index) {
    const rawOffset = index - activeIndex;
    const half = Math.floor(artworks.length / 2);

    if (rawOffset > half) {
      return rawOffset - artworks.length;
    }

    if (rawOffset < -half) {
      return rawOffset + artworks.length;
    }

    return rawOffset;
  }

  function getPlacement(offset) {
    if (placements[String(offset)]) {
      return placements[String(offset)];
    }

    const direction = offset < 0 ? -1 : 1;

    return {
      xDesktop: direction * 760,
      xMobile: direction * 360,
      z: -360,
      rotateY: direction * -64,
      scale: 0.74,
      opacity: 0,
      blur: 4,
      zIndex: 0
    };
  }

  function buildCards() {
    const cards = artworks.map((artwork, index) => {
      const card = document.createElement("article");
      const button = document.createElement("button");
      const image = document.createElement("img");
      const meta = document.createElement("div");
      const titleGroup = document.createElement("div");
      const title = document.createElement("h2");
      const detail = document.createElement("p");
      const year = document.createElement("p");

      card.className = "carousel__card";
      card.dataset.index = String(index);

      button.className = "carousel__card-button";
      button.type = "button";
      button.setAttribute("aria-label", `Show ${artwork.title}`);

      image.className = "carousel__image";
      image.src = artwork.src;
      image.alt = artwork.alt;

      meta.className = "carousel__meta";
      titleGroup.className = "carousel__title-group";

      title.className = "carousel__title";
      title.textContent = artwork.title;

      detail.className = "carousel__detail";
      detail.textContent = artwork.detail;

      year.className = "carousel__year";
      year.textContent = artwork.year;

      titleGroup.append(title, detail);
      meta.append(titleGroup, year);
      button.append(image, meta);
      card.append(button);
      track.append(card);
      return card;
    });

    return cards;
  }

  const cards = buildCards();

  function updateCounter() {
    const current = String(activeIndex + 1).padStart(2, "0");
    const total = String(artworks.length).padStart(2, "0");
    counter.textContent = `${current} / ${total}`;
  }

  function render() {
    const compact = window.innerWidth <= 900;

    cards.forEach((card, index) => {
      const offset = getRelativePosition(index);
      const placement = getPlacement(offset);
      const x = compact ? placement.xMobile : placement.xDesktop;
      const isVisible = Math.abs(offset) <= 2;
      const isCenter = offset === 0;
      const button = card.querySelector(".carousel__card-button");

      card.style.transform =
        `translate3d(calc(-50% + ${x}px), -50%, ${placement.z}px) ` +
        `rotateY(${placement.rotateY}deg) scale(${placement.scale})`;
      card.style.opacity = String(placement.opacity);
      card.style.filter = `blur(${placement.blur}px)`;
      card.style.zIndex = String(placement.zIndex);
      card.classList.toggle("is-center", isCenter);
      card.setAttribute("aria-hidden", String(!isVisible));
      button.tabIndex = isVisible ? 0 : -1;

      if (isCenter) {
        button.setAttribute("aria-current", "true");
      } else {
        button.removeAttribute("aria-current");
      }
    });

    updateCounter();
  }

  function goTo(index) {
    activeIndex = wrapIndex(index);
    render();
  }

  function next() {
    goTo(activeIndex + 1);
  }

  function previous() {
    goTo(activeIndex - 1);
  }

  function stopAutoplay() {
    if (autoplayId) {
      window.clearInterval(autoplayId);
      autoplayId = null;
    }
  }

  function startAutoplay() {
    stopAutoplay();

    if (reducedMotion.matches) {
      return;
    }

    autoplayId = window.setInterval(() => {
      next();
    }, intervalMs);
  }

  previousButton.addEventListener("click", () => {
    previous();
    startAutoplay();
  });

  nextButton.addEventListener("click", () => {
    next();
    startAutoplay();
  });

  cards.forEach((card, index) => {
    const button = card.querySelector(".carousel__card-button");

    button.addEventListener("click", () => {
      if (index !== activeIndex) {
        goTo(index);
      } else {
        next();
      }

      startAutoplay();
    });
  });

  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);
  carousel.addEventListener("focusin", stopAutoplay);
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      startAutoplay();
    }
  });

  window.addEventListener("resize", render);
  reducedMotion.addEventListener("change", startAutoplay);

  render();
  startAutoplay();
}
