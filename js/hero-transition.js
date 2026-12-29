(() => {
    "use strict";

    const init = () => {
        const hero = document.querySelector("#home");
        const experience = document.querySelector("#yacht-experience");
        const stage = document.querySelector(".yacht-stage");

        if (!hero || !experience || !stage) {
            console.warn("[LV Transition] Elementos necessarios nao encontrados.");
            return;
        }

        let ticking = false;
        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (reducedMotion) {
            hero.style.opacity = "1";
            hero.style.transform = "none";
            stage.style.opacity = "1";
            return;
        }

        const clamp = (value, min, max) =>
            Math.min(Math.max(value, min), max);

        const update = () => {
            const viewport = window.innerHeight;
            const heroBottom = hero.getBoundingClientRect().bottom;

            // A transicao acontece enquanto o Hero sai da tela.
            const progress = clamp(
                (viewport - heroBottom) / viewport,
                0,
                1
            );

            // O Hero recua suavemente.
            const opacity = 1 - (progress * 0.45);
            const translateY = progress * -22;
            const scale = 1 - (progress * 0.018);

            hero.style.opacity = opacity.toFixed(3);
            hero.style.transform =
                `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;

            // A experiencia 3D ganha presenca durante a entrada.
            const stageOpacity = 0.45 + (progress * 0.55);
            stage.style.opacity = stageOpacity.toFixed(3);

            ticking = false;
        };

        const requestUpdate = () => {
            if (!ticking) {
                window.requestAnimationFrame(update);
                ticking = true;
            }
        };

        window.addEventListener("scroll", requestUpdate, {
            passive: true
        });

        window.addEventListener("resize", requestUpdate, {
            passive: true
        });

        update();

        console.info("[LV Transition] Transicao cinematografica ativa.");
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
