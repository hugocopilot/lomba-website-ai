function go(url, replace = false) {
    document.body.classList.add("page-out");
    setTimeout(() => (replace ? location.replace(url) : (location.href = url)), 400);
}

document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!/^(https?|file):$/.test(a.protocol) || a.origin !== location.origin || a.target || a.hash) return;
    e.preventDefault();
    go(a.href);
});

addEventListener("pageshow", (e) => {
    if (e.persisted) document.body.classList.remove("page-out");
});