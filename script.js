import slides from "./slides";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lenis smooth scroll
  const lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  const carousel = document.querySelector(".carousel");

  // Create all slides upfront (without inline styles - GSAP will control everything)
  function createAllSlides() {
    const existingSlide = carousel.querySelector(".slide");

    slides.forEach((slideData, index) => {
      if (index === 0) {
        // First slide already exists in HTML
        return;
      }

      const newSlide = document.createElement("div");
      newSlide.className = "slide";
      newSlide.innerHTML = `
        <div class="slide-img">
          <img src="/slide-img-${index + 1}.jpg" alt="" />
        </div>
        <div class="slide-copy">
          <div class="slide-tag">
            <p>${slideData.tag}</p>
          </div>
          <div class="slide-title">
            <h1>${slideData.title}</h1>
          </div>
          <div class="slide-description">
            <p>${slideData.description}</p>
          </div>
          <a href="#" class="slide-cta">
            <span>Take A Look</span>
          </a>
        </div>
      `;

      carousel.appendChild(newSlide);
    });
  }

  function updateProgressBars(progress) {
    const progressBars = document.querySelectorAll(".progress-bar");
    progressBars.forEach((bar, index) => {
      const barProgress = Math.min(Math.max(progress * 5 - index, 0), 1);
      bar.style.setProperty("--progress", barProgress);
    });
  }

  // Create all slides
  createAllSlides();

  // Wait for next frame to ensure DOM is fully ready
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const allSlides = carousel.querySelectorAll(".slide");
      const totalSlides = allSlides.length;

      // Initialize ALL slides with GSAP (explicit starting states)
      allSlides.forEach((slide, index) => {
        const img = slide.querySelector(".slide-img img");
        const copy = slide.querySelector(".slide-copy");

        if (index === 0) {
          // First slide: fully visible
          gsap.set(slide, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" });
          gsap.set(img, { x: "0%", scale: 1.5 });
          gsap.set(copy, { x: "0%" });
        } else {
          // Other slides: hidden to the right
          gsap.set(slide, { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" });
          gsap.set(img, { x: "30%", scale: 1.5 });
          gsap.set(copy, { x: "100%" });
        }
      });

      // Create a master timeline for smooth scrubbed transitions
      const masterTimeline = gsap.timeline();

      // Build the timeline with all slide transitions using fromTo
      for (let i = 1; i < totalSlides; i++) {
        const prevSlide = allSlides[i - 1];
        const currentSlide = allSlides[i];

        const currentImg = currentSlide.querySelector(".slide-img img");
        const currentCopy = currentSlide.querySelector(".slide-copy");
        const prevImg = prevSlide.querySelector(".slide-img img");
        const prevCopy = prevSlide.querySelector(".slide-copy");

        // Smooth single transition with gentle easing
        masterTimeline
          .fromTo(currentSlide,
            { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" },
            { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 1, ease: "power1.inOut" },
            i - 1
          )
          .fromTo(currentImg,
            { x: "30%", scale: 1.5 },
            { x: "0%", scale: 1.5, duration: 1, ease: "power1.inOut" },
            i - 1
          )
          .fromTo(currentCopy,
            { x: "100%" },
            { x: "0%", duration: 1, ease: "power1.inOut" },
            i - 1
          )
          .fromTo(prevSlide,
            { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
            { clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)", duration: 1, ease: "power1.inOut" },
            i - 1
          )
          .fromTo(prevImg,
            { x: "0%", scale: 1.5 },
            { x: "-30%", scale: 1.5, duration: 1, ease: "power1.inOut" },
            i - 1
          )
          .fromTo(prevCopy,
            { x: "0%" },
            { x: "-100%", duration: 1, ease: "power1.inOut" },
            i - 1
          );
      }

      // Create the ScrollTrigger with scrub
      ScrollTrigger.create({
        trigger: ".carousel",
        start: "top top",
        end: `+=${window.innerHeight * totalSlides * 1.2}px`,
        pin: true,
        pinSpacing: true,
        scrub: 1.2, // Higher = smoother, more gradual
        animation: masterTimeline,
        onUpdate: (self) => {
          updateProgressBars(self.progress);
        },
      });
    });
  });
});
