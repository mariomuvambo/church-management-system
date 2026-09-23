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