(() => {
    "use strict";

    const root = document.querySelector("#yacht-experience");
    const canvas = document.querySelector("#yacht-canvas");
    const video = document.querySelector("#yacht-video");

    if (!root || !canvas) {
        console.error("Dibnah: root ou canvas nao encontrado.");
        return;
    }

    const ctx = canvas.getContext("2d", {
        alpha: false
    });

    if (!ctx) {
        console.error("Dibnah: canvas indisponivel.");
        return;
    }

    const TOTAL = 515;
    const BASE = "assets/images/dibnah-frames/";
    const WIDTH = 1920;
    const HEIGHT = 1080;

    const cache = new Map();

    let targetFrame = 1;
    let lastProgress = 0;
    let raf = null;
    let lastDirection = 1;

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.min(WIDTH, Math.round(window.innerWidth * dpr));
        const height = Math.round(width * HEIGHT / WIDTH);

        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }

        drawFrame(targetFrame);
    }

    function getProgress() {
        const rect = root.getBoundingClientRect();
        const distance = root.offsetHeight - window.innerHeight;

        if (distance <= 0) return 0;

        return clamp(-rect.top / distance, 0, 1);
    }

    function drawFrame(number) {
        const img = cache.get(number);

        if (!img || !img.complete || !img.naturalWidth) return;

        const cw = canvas.width;
        const ch = canvas.height;

        const scale = Math.min(cw / WIDTH, ch / HEIGHT);
        const dw = WIDTH * scale;
        const dh = HEIGHT * scale;

        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;

        ctx.fillStyle = "#101214";
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, dx, dy, dw, dh);
    }

    function loadFrame(number) {
        number = clamp(number, 1, TOTAL);

        if (cache.has(number)) return;

        const img = new Image();
        cache.set(number, img);

        img.onload = () => {
            if (number === targetFrame) {
                drawFrame(number);
            }
        };

        img.onerror = () => {
            console.warn("Dibnah: falha ao carregar frame", number);
            cache.delete(number);
        };

        img.src = BASE + "DIBNAH_" +
            String(number).padStart(4, "0") + ".jpg";
    }

    function trimCache() {
        if (cache.size <= 64) return;

        const entries = [...cache.keys()]
            .sort((a, b) =>
                Math.abs(b - targetFrame) - Math.abs(a - targetFrame)
            );

        while (cache.size > 64 && entries.length) {
            const number = entries.shift();
            const img = cache.get(number);

            if (img && img.complete) {
                img.onload = null;
                img.onerror = null;
                img.src = "";
                cache.delete(number);
            }
        }
    }

    function update() {
        raf = null;

        const progress = getProgress();

        if (progress !== lastProgress) {
            lastDirection = progress > lastProgress ? 1 : -1;
            lastProgress = progress;
        }

        targetFrame = Math.round(progress * (TOTAL - 1)) + 1;

        // Prioriza o quadro exato da posicao atual.
        loadFrame(targetFrame);

        // Pre-carrega os quadros na direcao da rolagem.
        for (let i = 1; i <= 20; i++) {
            loadFrame(targetFrame + i * lastDirection);
        }

        // Mantem alguns quadros anteriores disponiveis.
        for (let i = 1; i <= 5; i++) {
            loadFrame(targetFrame - i * lastDirection);
        }

        drawFrame(targetFrame);
        trimCache();
    }

    function scheduleUpdate() {
        if (raf !== null) return;
        raf = requestAnimationFrame(update);
    }

    // O canvas passa a ser a imagem principal.
    canvas.style.display = "block";

    if (video) {
        video.pause();
        video.preload = "none";

        // Impede o download desnecessario do MP4.
        video.querySelectorAll("source").forEach(source => {
            source.removeAttribute("src");
        });

        video.removeAttribute("src");
        video.load();
        video.style.display = "none";
    }

    window.addEventListener("scroll", scheduleUpdate, {
        passive: true
    });

    window.addEventListener("resize", () => {
        resizeCanvas();
        scheduleUpdate();
    }, {
        passive: true
    });

    window.addEventListener("orientationchange", () => {
        resizeCanvas();
        scheduleUpdate();
    });

    resizeCanvas();
    loadFrame(1);
    scheduleUpdate();

    console.info(
        "Dibnah: sistema de 515 frames ativo. Renderizacao por canvas."
    );
})();
