(() => {
    "use strict";

    const imageMap = {
        lv28: ["p1.jpeg", "p1.2.jpeg", "p1.3.jpeg"],
        furniture: ["p2.1.jpeg", "p2.2.jpeg", "p2.3.jpeg"],
        cnc: ["p3.1.jpeg", "p3.2.jpeg", "p3.3.jpeg"]
    };

    const descriptions = {
        lv28: [
            "LV28 - Desenvolvimento de embarcação - imagem 1",
            "LV28 - Desenvolvimento de embarcação - imagem 2",
            "LV28 - Desenvolvimento de embarcação - imagem 3"
        ],
        furniture: [
            "Mobiliário náutico - imagem 1",
            "Mobiliário náutico - imagem 2",
            "Mobiliário náutico - imagem 3"
        ],
        cnc: [
            "Desenvolvimento e usinagem CNC - imagem 1",
            "Desenvolvimento e usinagem CNC - imagem 2",
            "Desenvolvimento e usinagem CNC - imagem 3"
        ]
    };

    function applyImages() {
        let completed = 0;

        document.querySelectorAll("[data-project-carousel]").forEach(carousel => {
            const project = carousel.dataset.projectCarousel;
            const filenames = imageMap[project];

            if (!filenames) return;

            const slides = carousel.querySelectorAll(".project-carousel-slide");

            if (slides.length !== 3) return;

            slides.forEach((slide, index) => {
                const src = "assets/images/project-carousel/" + filenames[index];

                let img = slide.querySelector("img.project-carousel-image");

                if (!img) {
                    img = document.createElement("img");
                    img.className = "project-carousel-image";
                    slide.insertBefore(img, slide.firstChild);
                }

                img.src = src;
                img.alt = descriptions[project][index];
                img.loading = "eager";
                img.decoding = "async";
                img.draggable = false;

                slide.classList.add("has-project-image");
            });

            completed++;
        });

        return completed === 3;
    }

    function initialize() {
        if (applyImages()) return;

        const observer = new MutationObserver(() => {
            if (applyImages()) observer.disconnect();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        applyImages();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
        initialize();
    }
})();