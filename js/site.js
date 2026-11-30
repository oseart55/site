// Shared behaviour for every page: highlight the current nav link, keep the © year current.
document.addEventListener("DOMContentLoaded", () => {
    const normalize = (path) => {
        path = path.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
        return path.length > 1 ? path.replace(/\/$/, "") : path;
    };
    const current = normalize(window.location.pathname);

    for (const link of document.querySelectorAll(".navbar nav.links a")) {
        if (normalize(link.getAttribute("href")) === current) {
            link.setAttribute("aria-current", "page");
        }
    }

    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
});
