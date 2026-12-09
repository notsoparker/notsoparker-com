// Toggle navigation menu and hamburger animation
function toggleMenu() {
    var nav = document.querySelector(".nav");
    var hamburger = document.querySelector(".hamburger");
    
    nav.classList.toggle("open");
    hamburger.classList.toggle("change");
}

// Generate random hex color
function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// Wrap title letters in span + hover event
document.addEventListener("DOMContentLoaded", () => {
    const titleElement = document.getElementById("hover-title");
    if (!titleElement) return;

    function wrapLetters(node) {
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.nodeValue;
            const fragment = document.createDocumentFragment();

            for (let i = 0; i < text.length; i++) {
                const span = document.createElement("span");
                span.classList.add("letter");
                span.textContent = text[i];
                
                span.addEventListener("mouseenter", () => {
                    span.style.color = getRandomColor();
                });

                span.addEventListener("mouseleave", () => {
                    span.style.color = ""; 
                });

                fragment.appendChild(span);
            }
            node.parentNode.replaceChild(fragment, node);
        } else {
            Array.from(node.childNodes).forEach(child => wrapLetters(child));
        }
    }

    wrapLetters(titleElement);
});





(() => {
  const CARD_GAP = 0;         // Horizontal spacing between cards (px)
  const LERP_FACTOR = 0.085;   // Lower = heavier glide/momentum, higher = snappier
  const DRAG_MULTIPLIER = 1.4; // Sensitivity when dragging

  // Distinct auto-scroll speeds and directions per row (px per frame)
  const ROW_CONFIGS = [
    { autoSpeed: -0.55, itemsPerRow: 10 },
    { autoSpeed: -0.45, itemsPerRow: 10 },
    { autoSpeed: -0.65, itemsPerRow: 10 }
  ];

  // Placeholder business card generator (SVG Data URIs so no external network calls are needed)
  const PALETTES = [
    { bg: "#048ba8", accent: "#e4e4e7", text: "#ffffff", sub: "#a1a1aa" },
    { bg: "#70b77e", accent: "#e4e4e7", text: "#ffffff", sub: "#a1a1aa" },
    { bg: "#bea7e5", accent: "#e4e4e7", text: "#ffffff", sub: "#a1a1aa" },
    { bg: "#f29e4c", accent: "#e4e4e7", text: "#ffffff", sub: "#a1a1aa" },
    { bg: "#ff495c", accent: "#e4e4e7", text: "#ffffff", sub: "#a1a1aa" }
  ];

  function createPlaceholderCardDataURI(rowIndex, cardIndex) {
    const p = PALETTES[(rowIndex * 3 + cardIndex) % PALETTES.length];
    const cardNum = String(rowIndex * 10 + cardIndex + 1).padStart(2, "0");

    const svg = `
          <svg xmlns="http://www.w3.org/2000/svg" width="560" height="320" viewBox="0 0 560 320">
            <rect width="560" height="320" fill="${p.bg}" />
          </svg>
        `.trim();

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  class IndependentCarouselRow {
    constructor(rowEl, rowIndex, config) {
      this.rowEl = rowEl;
      this.rowIndex = rowIndex;
      this.autoSpeed = config.autoSpeed;
      this.itemsCount = config.itemsPerRow;

      this.cards = [];
      this.cardWidth = 280;
      this.step = this.cardWidth + CARD_GAP;
      this.totalWidth = this.step * this.itemsCount;

      // Motion & drag state isolated to this row
      this.currentX = 0;
      this.targetX = 0;
      this.isDragging = false;
      this.activePointerId = null;
      this.startPointerX = 0;
      this.startTargetX = 0;

      this.initDOM();
      this.measure();
      this.bindEvents();
    }

    initDOM() {
      const fragment = document.createDocumentFragment();

      for (let i = 0; i < this.itemsCount; i++) {
        const card = document.createElement("div");
        card.className = "card-item";

        const img = document.createElement("img");
        img.src = createPlaceholderCardDataURI(this.rowIndex, i);
        img.loading = "eager";

        card.appendChild(img);
        fragment.appendChild(card);
        this.cards.push(card);
      }

      this.rowEl.appendChild(fragment);
    }

    measure() {
      if (!this.cards.length) return;
      this.cardWidth = this.cards[0].offsetWidth;
      this.step = this.cardWidth + CARD_GAP;
      this.totalWidth = this.step * this.itemsCount;
    }

    bindEvents() {
      this.rowEl.addEventListener("pointerdown", (e) => {
        if (this.activePointerId !== null) return;
        this.activePointerId = e.pointerId;
        this.isDragging = true;
        this.startPointerX = e.clientX;
        this.startTargetX = this.targetX;
        this.rowEl.setPointerCapture(e.pointerId);
      });

      this.rowEl.addEventListener("pointermove", (e) => {
        if (!this.isDragging || e.pointerId !== this.activePointerId) return;
        const deltaX = (e.clientX - this.startPointerX) * DRAG_MULTIPLIER;
        this.targetX = this.startTargetX + deltaX;
      });

      const releasePointer = (e) => {
        if (e.pointerId !== this.activePointerId) return;
        this.isDragging = false;
        this.activePointerId = null;
      };

      this.rowEl.addEventListener("pointerup", releasePointer);
      this.rowEl.addEventListener("pointercancel", releasePointer);

      // Optional horizontal trackpad/wheel scrolling per row
      this.rowEl.addEventListener(
        "wheel",
        (e) => {
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            e.preventDefault();
            this.targetX -= e.deltaX;
          }
        },
        { passive: false }
      );
    }

    update() {
      // Auto-scroll gently when this specific row is not being dragged
      if (!this.isDragging) {
        this.targetX += this.autoSpeed;
      }

      // Smooth interpolation creates natural momentum after release
      this.currentX += (this.targetX - this.currentX) * LERP_FACTOR;

      // Position each card and wrap infinitely using positive modulo
      for (let i = 0; i < this.itemsCount; i++) {
        const basePos = i * this.step + this.currentX;
        const wrappedX =
          (((basePos + this.cardWidth) % this.totalWidth) + this.totalWidth) %
            this.totalWidth -
          this.cardWidth;

        this.cards[i].style.transform = `translate3d(${wrappedX}px, 0, 0)`;
      }
    }
  }

  // Initialize all 3 rows
  const rowElements = document.querySelectorAll(".carousel-row");
  const rows = Array.from(rowElements).map(
    (el, idx) => new IndependentCarouselRow(el, idx, ROW_CONFIGS[idx])
  );

  // Recalculate dimensions on window resize
  window.addEventListener("resize", () => {
    rows.forEach((row) => row.measure());
  });

  // Shared animation loop
  function animate() {
    for (let i = 0; i < rows.length; i++) {
      rows[i].update();
    }
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();