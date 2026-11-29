(() => {
    const NEXT = "home.html";

    function leave() {
        if (typeof go === "function") go(NEXT, true);
        else location.replace(NEXT);
    }

    if (document.documentElement.dataset.returning) {
        setTimeout(leave, 3200);
        return;
    }

    document.querySelectorAll("[data-set-mode]").forEach((btn) =>
        btn.addEventListener("click", () => {
            document.documentElement.dataset.mode = btn.dataset.setMode;
            try { localStorage.setItem("mode", btn.dataset.setMode); } catch (e) {}
            leave();
        }));
})();