(() => {
    const heroCta = document.getElementById("hero-cta");
    const solucaoSection = document.getElementById("solucao");
    if (heroCta && solucaoSection) {
        heroCta.addEventListener("click", () => {
            solucaoSection.scrollIntoView({ behavior: "smooth" });
        });
    }

    const copyEmailBtn = document.getElementById("copy-email");
    const copyEmailText = document.getElementById("copy-email-text");
    const copyEmailIcon = document.getElementById("copy-email-icon");
    if (copyEmailBtn && copyEmailText && copyEmailIcon) {
        const email = copyEmailBtn.dataset.email || copyEmailText.textContent.trim();
        let resetTimer = null;

        const copyToClipboard = async (text) => {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return;
            }
            const temp = document.createElement("textarea");
            temp.value = text;
            temp.style.position = "fixed";
            temp.style.opacity = "0";
            document.body.appendChild(temp);
            temp.select();
            document.execCommand("copy");
            document.body.removeChild(temp);
        };

        copyEmailBtn.addEventListener("click", async () => {
            try {
                await copyToClipboard(email);
                copyEmailText.textContent = "E-mail copiado!";
                copyEmailIcon.classList.remove("fa-regular", "fa-copy");
                copyEmailIcon.classList.add("fa-solid", "fa-check");
                clearTimeout(resetTimer);
                resetTimer = setTimeout(() => {
                    copyEmailText.textContent = email;
                    copyEmailIcon.classList.remove("fa-solid", "fa-check");
                    copyEmailIcon.classList.add("fa-regular", "fa-copy");
                }, 2200);
            } catch {
                copyEmailText.textContent = email;
            }
        });
    }

    const menuToggle = document.getElementById("menu-toggle");
    const mainNav = document.getElementById("main-nav");
    if (menuToggle && mainNav) {
        const icon = menuToggle.querySelector("i");

        const setMenuOpen = (open) => {
            mainNav.classList.toggle("hidden", !open);
            mainNav.classList.toggle("flex", open);
            menuToggle.setAttribute("aria-expanded", String(open));
            menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
            if (icon) {
                icon.classList.toggle("fa-bars", !open);
                icon.classList.toggle("fa-xmark", open);
            }
        };

        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
            setMenuOpen(!isOpen);
        });

        mainNav.querySelectorAll("a, button").forEach((item) => {
            item.addEventListener("click", () => {
                if (!window.matchMedia("(min-width: 768px)").matches) {
                    setMenuOpen(false);
                }
            });
        });

        window.addEventListener("resize", () => {
            if (window.matchMedia("(min-width: 768px)").matches) {
                setMenuOpen(false);
            }
        });
    }

    const track = document.getElementById("conquistas-track");
    const svg = document.getElementById("conquistas-svg");
    const pathBg = document.getElementById("conquistas-path-bg");
    const path = document.getElementById("conquistas-path");
    const dots = document.querySelectorAll(".conquista-dot");
    if (!track || !svg || !pathBg || !path) return;

    let totalLength = 0;
    let ticking = false;

    const buildPath = () => {
        const w = track.clientWidth;
        const h = track.clientHeight;
        if (!w || !h) return;

        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
        const trackRect = track.getBoundingClientRect();
        const cards = document.querySelectorAll(".conquista-card");
        const ys = [0.125, 0.375, 0.625, 0.875].map((fallback, i) => {
            const card = cards[i];
            if (!card) return h * fallback;
            const r = card.getBoundingClientRect();
            return r.top - trackRect.top + r.height / 2;
        });
        const [y1, y2, y3, y4] = ys;
        const cx = w * 0.5;
        const lx = isDesktop ? w * 0.22 : w * 0.3;
        const rx = isDesktop ? w * 0.78 : w * 0.7;

        dots.forEach((dot, i) => {
            dot.style.left = `${i % 2 === 0 ? lx : rx}px`;
            dot.style.top = `${ys[i]}px`;
            dot.dataset.step = (ys[i] / h).toFixed(3);
        });

        const d = [
            `M ${cx} 0`,
            `C ${cx} ${y1 * 0.5}, ${lx} ${y1 * 0.5}, ${lx} ${y1}`,
            `C ${lx} ${y1 + (y2 - y1) * 0.45}, ${rx} ${y2 - (y2 - y1) * 0.45}, ${rx} ${y2}`,
            `C ${rx} ${y2 + (y3 - y2) * 0.45}, ${lx} ${y3 - (y3 - y2) * 0.45}, ${lx} ${y3}`,
            `C ${lx} ${y3 + (y4 - y3) * 0.45}, ${rx} ${y4 - (y4 - y3) * 0.45}, ${rx} ${y4}`,
            `C ${rx} ${y4 + (h - y4) * 0.5}, ${cx} ${y4 + (h - y4) * 0.5}, ${cx} ${h}`,
        ].join(" ");

        pathBg.setAttribute("d", d);
        path.setAttribute("d", d);
        totalLength = path.getTotalLength();
        path.style.strokeDasharray = totalLength;
        updateScroll();
    };

    const updateScroll = () => {
        if (!totalLength) return;
        const rect = track.getBoundingClientRect();
        const vh = window.innerHeight;
        const start = vh * 0.78;
        const end = vh * 0.28;
        const range = rect.height + (start - end);
        const progress = Math.min(Math.max((start - rect.top) / range, 0), 1);

        path.style.strokeDashoffset = totalLength * (1 - progress);

        dots.forEach((dot) => {
            const step = Number(dot.dataset.step);
            const active = progress >= step;
            dot.classList.toggle("bg-[#5cc27a]", active);
            dot.classList.toggle("border-[#5cc27a]", active);
            dot.classList.toggle("scale-125", active);
            dot.classList.toggle("bg-[#1c1a1a]", !active);
            dot.classList.toggle("border-[#5cc27a]/40", !active);
        });
    };

    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            updateScroll();
            ticking = false;
        });
    };

    buildPath();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildPath);
})();