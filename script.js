        (() => {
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
                const lx = w * 0.22;
                const rx = w * 0.78;

                dots.forEach((dot, i) => {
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
                const start = vh * 0.85;
                const end = vh * 0.25;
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