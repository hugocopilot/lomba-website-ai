(() => {
    const layer = document.querySelector(".doodles");
    if (!layer) return;

    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    const isStill = () => document.documentElement.dataset.mode === "formal";

    const PALETTE = ["52,158,154", "22,163,74", "250,204,21", "56,189,248"];
    const MOVES = [
        { move: "sway", dirn: "alternate", ease: "ease-in-out", time: [5, 14] },
        { move: "turn", dirn: "normal", ease: "linear", time: [30, 70] },
        { move: "bob", dirn: "alternate", ease: "ease-in-out", time: [3, 7] },
    ];
    const GAP = 16;
    const OVERLAP = 0.15;

    let bodies = [], W = 0, H = 0, small = false;
    let visible = true, id = 0, last = 0, mx = 0, my = 0;

    function style(el) {
        el.dataset.s ||= parseFloat(el.style.getPropertyValue("--s"));
        const depth = rand(0.35, 1);
        const wide = el.offsetWidth > el.offsetHeight * 2.5;
        const m = pick(wide ? MOVES.filter((o) => o.move !== "turn") : MOVES);
        const rgb = pick(PALETTE);
        const vars = {
            "--s": `${el.dataset.s * (0.6 + depth * 0.8)}rem`,
            "--move": m.move, "--dirn": m.dirn, "--ease": m.ease,
            "--sw": `${rand(...m.time)}s`, "--a": `${rand(6, 18)}deg`,
            "--t2": `${-rand(0, 14)}s`, "--e": `${rand(0, 1.2)}s`,
            "--z": Math.round(depth * 60),
            "--ink": `rgba(${rgb}, ${0.15 + depth * 0.4})`,
            "--c": `rgba(${rgb}, 0.85)`, "--f": `rgba(${rgb}, 0.3)`,
        };
        for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
        el.style.translate = "";
        return depth;
    }

    function scatter() {
        if (!layer.clientWidth) return sync();
        W = layer.clientWidth;
        H = layer.clientHeight;
        small = W < 600;
        const all = shuffle([...layer.querySelectorAll(".doodle")]);
        const max = small ? 6 : Math.min(10, all.length);
        all.forEach((el, i) => { el.style.display = i < max ? "" : "none"; });
        const items = all.slice(0, max);
        const cols = small ? 2 : 4;
        const rows = Math.ceil(items.length / cols);
        const cells = shuffle([...Array(cols * rows).keys()]);
        const cw = W / cols, ch = H / rows;
        bodies = items.map((el, i) => {
            const depth = style(el);
            const r = el.getBoundingClientRect();
            const x = (cells[i] % cols) * cw + rand(0, Math.max(0, cw - r.width));
            const y = Math.floor(cells[i] / cols) * ch + rand(0, Math.max(0, ch - r.height));
            el.style.setProperty("--x", `${x}px`);
            el.style.setProperty("--y", `${y}px`);
            const cs = getComputedStyle(el);
            const angle = rand(0, Math.PI * 2);
            const speed = rand(12, 50) * (small ? 0.6 : 1) * (0.4 + depth * 1.2);
            return {
                el, x, y, x0: x, y0: y, w: parseFloat(cs.width), h: parseFloat(cs.height),
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            };
        });
        layer.classList.add("ready");
        sync();
    }

    function collide(a, b) {
        const dx = a.x + a.w / 2 - (b.x + b.w / 2);
        const dy = a.y + a.h / 2 - (b.y + b.h / 2);
        const ox = (a.w + b.w) / 2 + GAP - Math.abs(dx);
        const oy = (a.h + b.h) / 2 + GAP - Math.abs(dy);
        if (ox <= 0 || oy <= 0) return;
        const horizontal = ox < oy;
        const s = (horizontal ? dx : dy) < 0 ? -1 : 1;
        const [p, v, o] = horizontal ? ["x", "vx", ox] : ["y", "vy", oy];
        a[p] += (s * o) / 2;
        b[p] -= (s * o) / 2;
        if ((a[v] - b[v]) * s < 0) [a[v], b[v]] = [b[v], a[v]];
    }

    function step(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        for (const b of bodies) {
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            const ox = b.w * OVERLAP, oy = b.h * OVERLAP;
            const maxX = Math.max(-ox, W - b.w + ox), maxY = Math.max(-oy, H - b.h + oy);
            if (b.x < -ox) { b.x = -ox; b.vx = Math.abs(b.vx); }
            else if (b.x > maxX) { b.x = maxX; b.vx = -Math.abs(b.vx); }
            if (b.y < -oy) { b.y = -oy; b.vy = Math.abs(b.vy); }
            else if (b.y > maxY) { b.y = maxY; b.vy = -Math.abs(b.vy); }
        }
        bodies.forEach((a, i) => bodies.slice(i + 1).forEach((b) => collide(a, b)));
        for (const b of bodies) b.el.style.translate = `${b.x - b.x0}px ${b.y - b.y0}px`;
        layer.style.setProperty("--mx", mx);
        layer.style.setProperty("--my", my);
    }

    function loop(now) {
        step(now);
        id = requestAnimationFrame(loop);
    }

    function sync() {
        const run = visible && !isStill() && bodies.length > 0;
        if (run && !id) { last = performance.now(); id = requestAnimationFrame(loop); }
        if (!run && id) { cancelAnimationFrame(id); id = 0; }
    }

    document.fonts.ready.then(scatter);
    document.addEventListener("modechange", scatter);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(layer);
    new ResizeObserver(() => {
        if (layer.clientWidth && (layer.clientWidth < 600) !== small) scatter();
    }).observe(layer);
    addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        mx = e.clientX / innerWidth - 0.5;
        my = e.clientY / innerHeight - 0.5;
    });
})();