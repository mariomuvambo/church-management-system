const MONTHS = [
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez",
];

// "2024-03-15" ou ISO completo -> "15 mar 2024"
export const formatDate = (value?: string | null): string => {
    if (!value) return "—";
    const [datePart] = value.split("T");
    const [y, m, d] = datePart.split("-").map(Number);
    if (!y || !m || !d) return value;
    return `${d} ${MONTHS[m - 1]} ${y}`;
};

export const calcAge = (birthDate?: string | null): number | null => {
    if (!birthDate) return null;
    const [y, m, d] = birthDate.split("-").map(Number);
    if (!y) return null;
    const today = new Date();
    let age = today.getFullYear() - y;
    const beforeBirthday =
        today.getMonth() + 1 < m ||
        (today.getMonth() + 1 === m && today.getDate() < d);
    if (beforeBirthday) age--;
    return age >= 0 ? age : null;
};

// Números moçambicanos: "84 123 4567" -> "258841234567"
export const toInternationalPhone = (phone?: string | null): string | null => {
    if (!phone) return null;
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 9 && digits.startsWith("8")) return `258${digits}`;
    return digits || null;
};

export const whatsappUrl = (phone?: string | null): string | null => {
    const intl = toInternationalPhone(phone);
    return intl ? `https://wa.me/${intl}` : null;
};

export const initials = (first?: string, last?: string): string =>
    `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "?";

// 125000.5 (ou "125000.50" vindo do Django) -> "125 000,50 MT"
export const formatMoney = (value: unknown, withCurrency = true) => {
    const n = Number(value ?? 0);
    if (!Number.isFinite(n)) return withCurrency ? "— MT" : "—";
    const [int, dec] = Math.abs(n).toFixed(2).split(".");
    const text = `${n < 0 ? "−" : ""}${int.replace(/\B(?=(\d{3})+(?!\d))/g, " ")},${dec}`;
    return withCurrency ? `${text} MT` : text;
};

// "1 500,50" ou "1500.50" -> "1500.50" (formato que a API espera), ou null se inválido
export const parseMoney = (text: string): string | null => {
    const clean = text.replace(/\s/g, "").replace(/MT$/i, "");
    if (!clean) return null;
    // Se tem vírgula, a vírgula é o separador decimal e os pontos são milhares
    const normalized = clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean;
    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
    const n = Number(normalized);
    return n > 0 ? n.toFixed(2) : null;
};