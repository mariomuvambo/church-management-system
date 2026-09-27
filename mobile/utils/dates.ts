// Datas: o utilizador escreve DD/MM/AAAA, a API usa AAAA-MM-DD.

export const maskDate = (text: string) => {
    const d = text.replace(/\D/g, "").slice(0, 8);
    if (d.length <= 2) return d;
    if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
    return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

export const isoToDisplay = (iso?: string | null) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("T")[0].split("-");
    return y && m && d ? `${d}/${m}/${y}` : "";
};

/** Devolve AAAA-MM-DD, null se vazio, ou "invalid". */
export const displayToIso = (
    value: string,
    { allowFuture = false }: { allowFuture?: boolean } = {}
): string | null | "invalid" => {
    if (!value) return null;
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return "invalid";
    const [, dd, mm, yyyy] = match;
    const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    const valid =
        date.getFullYear() === Number(yyyy) &&
        date.getMonth() === Number(mm) - 1 &&
        date.getDate() === Number(dd);
    if (!valid || Number(yyyy) < 1900) return "invalid";
    if (!allowFuture && date > new Date()) return "invalid";
    return `${yyyy}-${mm}-${dd}`;
};

// ---------- Data + hora (eventos) ----------

const WEEKDAYS_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const MONTHS_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const pad = (n: number) => String(n).padStart(2, "0");

export const maskTime = (text: string) => {
    const d = text.replace(/\D/g, "").slice(0, 4);
    return d.length <= 2 ? d : `${d.slice(0, 2)}:${d.slice(2)}`;
};

/** "04/10/2026" + "08:30" -> ISO em UTC (o servidor guarda o instante certo). */
export const toIsoDateTime = (date: string, time: string): string | "invalid" => {
    const iso = displayToIso(date, { allowFuture: true });
    const t = time.match(/^(\d{2}):(\d{2})$/);
    if (!iso || iso === "invalid" || !t) return "invalid";
    const [h, m] = [Number(t[1]), Number(t[2])];
    if (h > 23 || m > 59) return "invalid";
    const [y, mo, d] = iso.split("-").map(Number);
    return new Date(y, mo - 1, d, h, m).toISOString();
};

/** ISO -> { date: "04/10/2026", time: "08:30" } na hora local do telemóvel. */
export const splitIso = (iso?: string | null) => {
    if (!iso) return { date: "", time: "" };
    const d = new Date(iso);
    if (isNaN(d.getTime())) return { date: "", time: "" };
    return {
        date: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
        time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    };
};

export const timeOf = (iso: string) => {
    const d = new Date(iso);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** "sáb, 4 out · 08:30 – 10:00" ou "4 out 08:30 – 6 out 18:00" */
export const formatEventRange = (startIso: string, endIso: string) => {
    const s = new Date(startIso);
    const e = new Date(endIso);
    const day = (d: Date) => `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
    if (sameDay(s, e)) return `${WEEKDAYS_SHORT[s.getDay()]}, ${day(s)} · ${timeOf(startIso)} – ${timeOf(endIso)}`;
    return `${day(s)} ${timeOf(startIso)} – ${day(e)} ${timeOf(endIso)}`;
};