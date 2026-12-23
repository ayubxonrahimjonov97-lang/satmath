// Theme toggle: remembers the choice, otherwise follows the system.
document.querySelector(".theme-toggle").addEventListener("click", () => {
    const root = document.documentElement;
    const systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
    const current = root.dataset.theme || (systemDark ? "dark" : "light");
    root.dataset.theme = current === "dark" ? "light" : "dark";
    try {
        localStorage.setItem("theme", root.dataset.theme);
    } catch (e) {}
});


// Show exponents such as x^2 or 2^(x+1) as real superscripts.
document.querySelectorAll("[data-math]").forEach((element) => {
    const parts = element.textContent.split(/\^(\([^)]+\)|-?\w+)/);
    if (parts.length === 1) return;

    element.replaceChildren(...parts.map((part, i) => {
        if (i % 2 === 0) return document.createTextNode(part);
        const sup = document.createElement("sup");
        sup.textContent = part.replace(/^\((.*)\)$/, "$1");
        return sup;
    }));
});


// Keyboard shortcuts on the question page.
const answerForm = document.getElementById("answer-form");

if (answerForm) {
    document.addEventListener("keydown", (event) => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;

        const letter = event.key.toUpperCase();
        if (["A", "B", "C", "D"].includes(letter)) {
            const input = answerForm.querySelector(`input[value="${letter}"]`);
            input.checked = true;
            input.focus();
        }
    });
}


// Home page parabola: y = a(x - h)^2 + k, drawn at 20px per unit.
const plotter = document.getElementById("plotter");

if (plotter) {
    const $ = (id) => document.getElementById(id);
    const sliders = ["a", "h", "k"].map($);
    const pretty = (n) => String(Math.round(n * 100) / 100).replace("-", "−");
    const toX = (x) => 200 + x * 20;
    const toY = (y) => 200 - y * 20;
    const signed = (n) => (n < 0 ? ` − ${pretty(-n)}` : ` + ${pretty(n)}`);

    const draw = () => {
        const [a, h, k] = sliders.map((slider) => Number(slider.value));

        sliders.forEach((slider) => {
            slider.nextElementSibling.textContent = pretty(slider.value);
        });

        let path = "";
        for (let x = -20; x <= 20; x += 0.125) {
            const y = a * (x - h) ** 2 + k;
            path += `${path ? "L" : "M"}${toX(x)} ${toY(y).toFixed(1)}`;
        }
        $("curve").setAttribute("d", path);
        $("symmetry").setAttribute("d", `M${toX(h)} 0V400`);
        $("vertex").setAttribute("cx", toX(h));
        $("vertex").setAttribute("cy", toY(k));

        // Real roots exist when -k/a is not negative.
        const square = a === 0 ? NaN : -k / a;
        const offset = Math.sqrt(square);
        const roots = square >= 0 ? [h - offset, h + offset] : [];
        [$("root-1"), $("root-2")].forEach((dot, i) => {
            dot.style.display = roots.length ? "" : "none";
            if (roots.length) dot.setAttribute("cx", toX(roots[i]));
        });

        const isLine = a === 0;
        $("symmetry").style.display = $("vertex").style.display = isLine ? "none" : "";

        if (isLine) {
            $("equation").textContent = `y = ${pretty(k)}`;
            $("plot-facts").textContent = "With a = 0 it is a flat line, not a parabola.";
            return;
        }

        const lead = a === 1 ? "" : a === -1 ? "−" : pretty(a);
        const square_ = h === 0 ? "x²" : `(x${signed(-h)})²`;
        $("equation").textContent = `y = ${lead}${square_}${k === 0 ? "" : signed(k)}`;

        const crossing = !roots.length
            ? "Never crosses the x-axis."
            : offset === 0
                ? `Touches the x-axis at ${pretty(h)}.`
                : `Crosses the x-axis at ${pretty(roots[0])} and ${pretty(roots[1])}.`;
        $("plot-facts").textContent = `Vertex (${pretty(h)}, ${pretty(k)}). ${crossing}`;
    };

    sliders.forEach((slider) => slider.addEventListener("input", draw));
    draw();
}
