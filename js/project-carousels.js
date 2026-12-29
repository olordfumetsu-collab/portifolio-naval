(() => {
    "use strict";

    document.querySelectorAll("[data-project-carousel]").forEach((carousel) => {
        const slides = Array.from(
            carousel.querySelectorAll(".project-carousel-slide")
        );

        const dots = Array.from(
            carousel.querySelectorAll("[data-carousel-go]")
        );

        const previous = carousel.querySelector("[data-carousel-prev]");
        const next = carousel.querySelector("[data-carousel-next]");

        if (slides.length !== 3 || dots.length !== 3) return;

        let current = 0;

        function showSlide(index) {
            current = (index + slides.length) % slides.length;

            slides.forEach((slide, i) => {
                const active = i === current;
                slide.classList.toggle("is-active", active);
                slide.setAttribute("aria-hidden", String(!active));
            });

            dots.forEach((dot, i) => {
                const active = i === current;
                dot.classList.toggle("is-active", active);
                dot.setAttribute("aria-current", active ? "true" : "false");
            });
        }

        previous?.addEventListener("click", () => {
            showSlide(current - 1);
        });

        next?.addEventListener("click", () => {
            showSlide(current + 1);
        });

        dots.forEach((dot, i) => {
            dot.addEventListener("click", () => showSlide(i));
        });

        showSlide(0);
    });
})();