const input = document.getElementById("function");
const button = document.getElementById("analyze");
const results = document.getElementById("results");

button.addEventListener("click", function () {
    const f = input.value.trim();

    if (f === "") {
        results.textContent = "Введите функцию!";
        return;
    }

    try {
        const d1 = math.derivative(f, "x");
        const d2 = math.derivative(d1, "x");


        results.innerText =
            "Функция: " + formatFormula(f) + "\n" +
            "Первая производная: " +
            formatFormula(d1.toString()) + "\n" +
            "Вторая производная: " +
            formatFormula(d2.toString());

        const points = findStationaryPoints(d1);

        if (points === null) {
            results.innerText += "\nПроизводная равна нулю";
        }
        else if (points.length === 0) {
            results.innerText += "\nСтационарные точки не найдены";
        }
        else {
            results.innerText += "\nСтационарные точки: " +
                points.map(x => Number(x.toFixed(5))).join("; ");
        }

        const extrema = findExtrema(f, d1, points);
        const roots = findRoots(f, points);
        buildGraph(f, extrema, roots);
        if (roots === null) {
            results.innerText += "\nЛюбое x является корнем";
        }
        else if (roots.length === 0) {
            results.innerText += "\nНули функции не найдены";
        }
        else {
            results.innerText += "\nНули функции: " +
                roots.map(x => Number(x.toFixed(5))).join("; ");
        }

        if (points === null) {
            results.innerText += "\nФункция постоянная";
        }
        else if (extrema.length === 0) {
            results.innerText += "\nЭкстремумы не найдены";
        }
        else {
            for (let i = 0; i < extrema.length; i++) {
                const e = extrema[i];
                results.innerText += "\n" + e.type +
                    ": (" + Number(e.x.toFixed(5)) +
                    "; " + Number(e.y.toFixed(5)) + ")";
            }
        }

        const intervals = findMonotonicity(d1, points);

        results.innerText += "\n\nПромежутки монотонности:";

        for (let i = 0; i < intervals.length; i++) {
            results.innerText += "\n" + intervals[i];
        }
    }
    catch (error) {
        results.textContent = "Ошибка вычисления функции!";
    }
});

function buildGraph(f, extrema, roots) {
    const x = [];
    const y = [];
    const expr = math.compile(f);
    for (let i = -500; i <= 500; i++) {
        const t = i / 100;
        x.push(t);

        try {
            const v = expr.evaluate({ x: t });
            y.push(Number.isFinite(v) ? v : null);
        }
        catch (error) {
            y.push(null);
        }
    }

    const data = [{
        x: x,
        y: y,
        type: "scatter",
        mode: "lines",
        name: "f(x)",
        line: {
            color: "#32d6b1",
            width: 3
        }
    }];
    if (extrema.length > 0) {
        data.push({
            x: extrema.map(e => e.x),
            y: extrema.map(e => e.y),
            type: "scatter",
            mode: "markers+text",
            name: "Экстремумы",
            text: extrema.map(e => e.type),
            textposition: "top center",
            marker: {
                size: 10,
                color: extrema.map(e =>
                    e.type === "Максимум"
                        ? "#f5b942"
                        : "#60a5fa"
                )
            }
        });

        for (let i = 0; i < extrema.length; i++) {
            const e = extrema[i];

            data.push({
                x: [e.x, e.x],
                y: [0, e.y],
                type: "scatter",
                mode: "lines",
                showlegend: false,
                hoverinfo: "skip",
                line: {
                    color: "#9ca3af",
                    width: 1,
                    dash: "dot"
                }
            });

            data.push({
                x: [0, e.x],
                y: [e.y, e.y],
                type: "scatter",
                mode: "lines",
                showlegend: false,
                hoverinfo: "skip",
                line: {
                    color: "#9ca3af",
                    width: 1,
                    dash: "dot"
                }
            });
        }
    }
    if (roots !== null && roots.length > 0) {
        data.push({
            x: roots,
            y: roots.map(x => 0),
            type: "scatter",
            mode: "markers",
            name: "Нули функции",
            marker: {
                size: 10,
                color: "#f87171"
            }
        });
    }
    const layout = {
        paper_bgcolor: "#191f26",
        plot_bgcolor: "#191f26",
        font: {
            color: "#e5e9ef"
        },
        xaxis: {
            title: { text: "x" },
            gridcolor: "#2b3540",
            zerolinecolor: "#83909e"
        },
        yaxis: {
            title: { text: "y" },
            gridcolor: "#2b3540",
            zerolinecolor: "#83909e"
        },
        margin: {
            l: 50,
            r: 20,
            t: 20,
            b: 50
        },
        height: 480
    };

    if (extrema.length >= 2) {
        const ex = extrema.map(e => e.x);
        const ey = extrema.map(e => e.y);

        const minX = Math.min(...ex);
        const maxX = Math.max(...ex);

        const minY = Math.min(...ey);
        const maxY = Math.max(...ey);

        const dx = Math.max(1, (maxX - minX) * 0.75);
        const dy = (maxY - minY) * 0.5;

        if (dy > 0) {
            layout.xaxis.range = [
                Math.max(-5, minX - dx),
                Math.min(5, maxX + dx)
            ];

            layout.yaxis.range = [
                minY - dy,
                maxY + dy
            ];
        }
    }

    if (extrema.length === 0) {
        const minX = -1.5;
        const maxX = 1.5;

        const values = y.filter((v, i) =>
            x[i] >= minX &&
            x[i] <= maxX &&
            Number.isFinite(v)
        );

        if (values.length > 0) {
            const minY = Math.min(...values);
            const maxY = Math.max(...values);

            const dy = (maxY - minY) * 0.1 || 1;

            layout.xaxis.range = [minX, maxX];

            layout.yaxis.range = [
                minY - dy,
                maxY + dy
            ];
        }
    }
    Plotly.newPlot("graph", data, layout, {
        responsive: true,
        displaylogo: false,
        scrollZoom: true
    });
}

function findStationaryPoints(d1) {
    if (d1.toString() === "0") {
        return null;
    }
    const expr = d1.compile();
    const points = []

    function valueAt(x) {
        try {
            const v = expr.evaluate({ x: x });
            return Number.isFinite(v) ? v : NaN;
        }
        catch (error) {
            return NaN;
        }
    }
    for (let i = -500; i <= 500; i++) {
        const x1 = i / 100;
        const x2 = (i + 1) / 100;

        const y1 = valueAt(x1);
        const y2 = valueAt(x2);

        if (y1 === 0) {
            points.push(x1)
        }

        if (i === 500) break;

        if (y1 * y2 < 0) {
            let a = x1;
            let b = x2;

            for (let j = 0; j < 35; j++) {
                const m = (a + b) / 2;
                const y = valueAt(m);

                if (!Number.isFinite(y)) break;

                if (y === 0) {
                    a = b = m;
                    break;
                }

                if (valueAt(a) * y < 0) {
                    b = m;
                }
                else {
                    a = m;
                }
            }
            const root = (a + b) / 2;
            if (Math.abs(valueAt(root)) < 0.000001) {
                points.push(root);
            }
        }
    }

    return points;
}

function findExtrema(f, d1, points) {
    const expr = math.compile(f);
    const der = d1.compile();
    const extrema = [];
    if (points == null) {
        return extrema;
    }

    for (let i = 0; i < points.length; i++) {
        const x = points[i];
        const h = 0.001;

        const left = der.evaluate({ x: x - h });
        const right = der.evaluate({ x: x + h });
        const y = expr.evaluate({ x: x });

        if (!Number.isFinite(left) ||
            !Number.isFinite(right) ||
            !Number.isFinite(y)) {
            continue;
        }

        if (left > 0 && right < 0) {
            extrema.push({
                x: x,
                y: y,
                type: "Максимум"
            });
        }
        else if (left < 0 && right > 0) {
            extrema.push({
                x: x,
                y: y,
                type: "Минимум"
            });
        }
    }

    return extrema;
}
function findMonotonicity(d1, points) {
    if (points === null) {
        return ["Функция постоянная"];
    }

    const der = d1.compile();
    const intervals = [];
    const bounds = [-5, ...points.filter(
        x => x > -5 && x < 5), 5];

    for (let i = 0; i < bounds.length - 1; i++) {
        const a = bounds[i];
        const b = bounds[i + 1];

        let positive = false;
        let negative = false;
        let valid = true;

        for (let j = 1; j < 100; j++) {
            const x = a + (b - a) * j / 100;

            try {
                const v = der.evaluate({ x: x });

                if (!Number.isFinite(v)) {
                    valid = false;
                    break;
                }

                if (v > 0) positive = true;
                if (v < 0) negative = true;
            }
            catch (error) {
                valid = false;
                break;
            }
        }

        const range = "(" +
            Number(a.toFixed(5)) + "; " +
            Number(b.toFixed(5)) + ")";

        if (valid && positive && !negative) {
            intervals.push("Возрастает: " + range);
        }
        else if (valid && negative && !positive) {
            intervals.push("Убывает: " + range);
        }
        else {
            intervals.push("Не определено: " + range);
        }
    }

    return intervals;
}
const aInput = document.getElementById("a");
const bInput = document.getElementById("b");
const cInput = document.getElementById("c");
const dInput = document.getElementById("d");

const paramResults = document.getElementById("paramResults");
const resetParams = document.getElementById("resetParams");

let parameterFormula = ""; 

function updateParameters() {
    const a = Number(aInput.value);
    const b = Number(bInput.value);
    const c = Number(cInput.value);
    const d = Number(dInput.value);

    document.getElementById("valueA").textContent = a;
    document.getElementById("valueB").textContent = b;
    document.getElementById("valueC").textContent = c;
    document.getElementById("valueD").textContent = d;

    const f = a + "*x^3 + " + b + "*x^2 + " +
        c + "*x + " + d;

    input.value = math.simplify(f).toString();
    parameterFormula = input.value;

    button.click();

    if (a !== 0) {
        const D = 4 * b * b - 12 * a * c;

        paramResults.innerText =
            "Кубическая функция\n" +
            "Дискриминант производной: " + D;

        if (D > 0) {
            paramResults.innerText +=
                "\nДва экстремума";
        }
        else if (D === 0) {
            paramResults.innerText +=
                "\nОдна стационарная точка без экстремума";
        }
        else {
            paramResults.innerText +=
                "\nЭкстремумы отсутствуют";
        }
    }
    else if (b !== 0) {
        paramResults.innerText =
            "Квадратичная функция\nОдин экстремум";
    }
    else if (c !== 0) {
        paramResults.innerText =
            "Линейная функция\nЭкстремумы отсутствуют";
    }
    else {
        paramResults.innerText = "Постоянная функция";
    }
}

aInput.addEventListener("input", updateParameters);
bInput.addEventListener("input", updateParameters);
cInput.addEventListener("input", updateParameters);
dInput.addEventListener("input", updateParameters);

resetParams.addEventListener("click", function () {
    aInput.value = 1;
    bInput.value = 0;
    cInput.value = -3;
    dInput.value = 0;

    updateParameters();
});

updateParameters();

function formatFormula(f) {
    const digits = "⁰¹²³⁴⁵⁶⁷⁸⁹";

    return String(f)
        .replace(/\bx\s^\s(\d+)(?=\s(?:$|[+-/)]))/g,
            function (match, n) {
                return "x" + n.split("").map(
                    d => digits[Number(d)]
                ).join("");
            })
        .replaceAll("*", "·")
        .replaceAll("-", "−");
}

function findRoots(f, points) {
    const roots = findStationaryPoints(math.parse(f));

    if (roots === null) {
        return null;
    }

    const expr = math.compile(f);

    for (const x of points || []) {
        try {
            const y = expr.evaluate({ x: x });

            if (Number.isFinite(y) &&
                Math.abs(y) < 0.00000001 &&
                !roots.some(r => Math.abs(r - x) < 0.00001)) {
                roots.push(x);
            }
        }
        catch (error) {
            continue;
        }
    }

    return roots.sort((a, b) => a - b);
}
function checkParameterMode() {
    const same = input.value.trim() === parameterFormula;

    paramResults.style.display = same ? "block" : "none";

    aInput.title = "Изменение коэффициентов многочлена";
    bInput.title = aInput.title;
    cInput.title = aInput.title;
    dInput.title = aInput.title;
}

button.addEventListener("click", checkParameterMode);
input.addEventListener("input", checkParameterMode);

checkParameterMode();