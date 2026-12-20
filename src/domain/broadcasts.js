const isRecord = (value) =>
  value && typeof value === "object" && !Array.isArray(value);
const arrayFromRelation = (value) => {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (isRecord(value?.data)) return [value.data];
  if (isRecord(value)) return [value];
  return [];
};
const countryInfo = (item) => {
  const country =
    item?.country ??
    item?.tvstation?.country ??
    item?.tvStation?.country ??
    item?.station?.country;
  if (typeof country === "string")
    return {
      name: country,
      code: item.country_code ?? item.countryCode ?? null,
    };
  return {
    name: country?.name ?? item.country_name ?? item.countryName ?? null,
    code:
      country?.iso2 ??
      country?.iso_code ??
      country?.code ??
      item.country_code ??
      item.countryCode ??
      null,
  };
};
const safeUrl = (value) => {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
};

/** Parse only provider-supplied TV station data. Never infer availability from generic links. */
export function getBroadcastAvailability(fixture, countryCode = "PT") {
  const raw =
    fixture?.tvStations ?? fixture?.tvstations ?? fixture?.tv_stations;
  if (raw == null)
    return {
      status: "unavailable",
      countryCode,
      stations: [],
      message:
        "A fonte não disponibilizou dados de transmissão para este jogo.",
    };
  const entries = arrayFromRelation(raw);
  if (!entries.length)
    return {
      status: "not_indicated",
      countryCode,
      stations: [],
      message: "A fonte não indica uma transmissão para este jogo.",
    };
  const named = entries
    .map((entry) => {
      const station =
        entry?.tvstation ?? entry?.tvStation ?? entry?.station ?? entry;
      const name =
        station?.name ??
        entry?.name ??
        entry?.channel_name ??
        entry?.channelName;
      if (typeof name !== "string" || !name.trim()) return null;
      const country = countryInfo(entry);
      return {
        name: name.trim(),
        country: country.name,
        countryCode:
          typeof country.code === "string" ? country.code.toUpperCase() : null,
        url: safeUrl(
          station?.url ?? station?.website ?? entry?.url ?? entry?.website,
        ),
      };
    })
    .filter(Boolean);
  if (!named.length)
    return {
      status: "unavailable",
      countryCode,
      stations: [],
      message:
        "A fonte devolveu dados de transmissão sem nome de canal utilizável.",
    };
  const target = countryCode.toUpperCase();
  const inCountry = named.filter(
    (station) =>
      station.countryCode === target ||
      (target === "PT" && /portugal/i.test(station.country || "")),
  );
  if (inCountry.length)
    return {
      status: "confirmed",
      countryCode: target,
      stations: inCountry,
      message: `Transmissão indicada pela fonte para ${target}.`,
    };
  const unknownTerritory = named.filter(
    (station) => !station.countryCode && !station.country,
  );
  if (unknownTerritory.length)
    return {
      status: "unavailable",
      countryCode: target,
      stations: unknownTerritory,
      message:
        "A fonte indica canais, mas não informa o território; não é possível confirmar a disponibilidade local.",
    };
  return {
    status: "not_indicated",
    countryCode: target,
    stations: [],
    message: `A fonte não indica uma transmissão para ${target}.`,
  };
}
