(() => {
    const orbit = document.querySelector(".orbit");
    if (!orbit) return;

    const SLOW_DOWN = 2.5;  // seconds to glide to a stop
    const SPEED_UP = 1;     // seconds to get back to full speed

    const stage = orbit.parentElement;
    const hubImg = stage.querySelector(".hub-img");
    const arms = [...orbit.children];
    let target = 1, speed = 1, id = 0, last = 0;

    orbit.style.setProperty("--step", `${360 / arms.length}deg`);
    arms.forEach((arm, i) => {
        arm.style.setProperty("--i", i);
        new Image().src = arm.firstElementChild.dataset.img;
    });

    function ease(now) {
        const secs = target < speed ? SLOW_DOWN : SPEED_UP;
        speed += (target - speed) * (1 - Math.exp(-3 * (now - last) / 1000 / secs));
        last = now;
        if (Math.abs(target - speed) < 0.002) speed = target;
        orbit.getAnimations({ subtree: true }).forEach((a) => (a.playbackRate = speed));
        id = speed === target ? 0 : requestAnimationFrame(ease);
    }

    function setTarget(t) {
        target = t;
        if (!id) {
            last = performance.now();
            id = requestAnimationFrame(ease);
        }
    }

    orbit.addEventListener("pointerover", (e) => {
        const card = e.target.closest("article");
        setTarget(card ? 0 : 1);
        stage.classList.toggle("showing", !!card);
        if (card) hubImg.src = card.dataset.img;
    });

    orbit.addEventListener("pointerleave", () => {
        setTarget(1);
        stage.classList.remove("showing");
    });
})();