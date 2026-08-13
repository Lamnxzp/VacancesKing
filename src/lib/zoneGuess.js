const DEPTS = {
  "01": ["A", "Lyon"],
  "02": ["B", "Amiens"],
  "03": ["A", "Clermont-Ferrand"],
  "04": ["B", "Aix-Marseille"],
  "05": ["B", "Aix-Marseille"],
  "06": ["B", "Nice"],
  "07": ["A", "Grenoble"],
  "08": ["B", "Reims"],
  "09": ["C", "Toulouse"],
  10: ["B", "Reims"],
  11: ["C", "Montpellier"],
  12: ["C", "Toulouse"],
  13: ["B", "Aix-Marseille"],
  14: ["B", "Normandie"],
  15: ["A", "Clermont-Ferrand"],
  16: ["A", "Poitiers"],
  17: ["A", "Poitiers"],
  18: ["B", "Orléans-Tours"],
  19: ["A", "Limoges"],
  21: ["A", "Dijon"],
  22: ["B", "Rennes"],
  23: ["A", "Limoges"],
  24: ["A", "Bordeaux"],
  25: ["A", "Besançon"],
  26: ["A", "Grenoble"],
  27: ["B", "Normandie"],
  28: ["B", "Orléans-Tours"],
  29: ["B", "Rennes"],
  30: ["C", "Montpellier"],
  31: ["C", "Toulouse"],
  32: ["C", "Toulouse"],
  33: ["A", "Bordeaux"],
  34: ["C", "Montpellier"],
  35: ["B", "Rennes"],
  36: ["B", "Orléans-Tours"],
  37: ["B", "Orléans-Tours"],
  38: ["A", "Grenoble"],
  39: ["A", "Besançon"],
  40: ["A", "Bordeaux"],
  41: ["B", "Orléans-Tours"],
  42: ["A", "Lyon"],
  43: ["A", "Clermont-Ferrand"],
  44: ["B", "Nantes"],
  45: ["B", "Orléans-Tours"],
  46: ["C", "Toulouse"],
  47: ["A", "Bordeaux"],
  48: ["C", "Montpellier"],
  49: ["B", "Nantes"],
  50: ["B", "Normandie"],
  51: ["B", "Reims"],
  52: ["B", "Reims"],
  53: ["B", "Nantes"],
  54: ["B", "Nancy-Metz"],
  55: ["B", "Nancy-Metz"],
  56: ["B", "Rennes"],
  57: ["B", "Nancy-Metz"],
  58: ["A", "Dijon"],
  59: ["B", "Lille"],
  60: ["B", "Amiens"],
  61: ["B", "Normandie"],
  62: ["B", "Lille"],
  63: ["A", "Clermont-Ferrand"],
  64: ["A", "Bordeaux"],
  65: ["C", "Toulouse"],
  66: ["C", "Montpellier"],
  67: ["B", "Strasbourg"],
  68: ["B", "Strasbourg"],
  69: ["A", "Lyon"],
  70: ["A", "Besançon"],
  71: ["A", "Dijon"],
  72: ["B", "Nantes"],
  73: ["A", "Grenoble"],
  74: ["A", "Grenoble"],
  75: ["C", "Paris"],
  76: ["B", "Normandie"],
  77: ["C", "Créteil"],
  78: ["C", "Versailles"],
  79: ["A", "Poitiers"],
  80: ["B", "Amiens"],
  81: ["C", "Toulouse"],
  82: ["C", "Toulouse"],
  83: ["B", "Nice"],
  84: ["B", "Aix-Marseille"],
  85: ["B", "Nantes"],
  86: ["A", "Poitiers"],
  87: ["A", "Limoges"],
  88: ["B", "Nancy-Metz"],
  89: ["A", "Dijon"],
  90: ["A", "Besançon"],
  91: ["C", "Versailles"],
  92: ["C", "Versailles"],
  93: ["C", "Créteil"],
  94: ["C", "Créteil"],
  95: ["C", "Versailles"],
};

function departmentFromPostal(postal) {
  if (!postal) return null;
  const digits = String(postal).replace(/\D/g, "");
  if (digits.length < 2) return null;
  // Outre-mer (97 / 98) and Corse (20) are in the API as their own
  // `zones` values, not A/B/C. We don't expose them yet.
  if (digits.startsWith("97") || digits.startsWith("98")) return null;
  if (digits.startsWith("20")) return null;
  return digits.slice(0, 2);
}

export function resolveZoneGuess({ country, postal, city } = {}) {
  const countryCode = String(country || "").toUpperCase();
  if (countryCode && countryCode !== "FR") return null;

  const hit = DEPTS[departmentFromPostal(postal)];
  if (!hit) return null;
  return { zone: hit[0], academy: hit[1], city: city || hit[1] };
}

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("geo failed");
  return response.json();
}

export async function guessZoneFromIp({ signal } = {}) {
  try {
    const data = await fetchJson("https://ipwho.is/", signal);
    if (data?.success === false) throw new Error("ipwho");
    return resolveZoneGuess({
      country: data.country_code,
      postal: data.postal,
      city: data.city,
    });
  } catch {
    return null;
  }
}
