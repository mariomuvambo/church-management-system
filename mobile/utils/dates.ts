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