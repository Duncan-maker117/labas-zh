import { isIP } from "node:net";
import { IP2Region } from "ip2region/node";
import {
  CHINA_CITY_COORDS,
  CHINA_PROVINCE_CAPITAL,
  COUNTRY_FALLBACK_COORDS,
  GLOBAL_CITY_COORDS,
  normalizeCnAdminName,
} from "./city-coords";

export interface ResolvedGeoLocation {
  countryCode: string;
  countryName: string;
  province: string;
  city: string;
  lat: number | null;
  lng: number | null;
  isLocalDev: boolean;
}

const LOCAL_DEV_LOCATION: ResolvedGeoLocation = {
  countryCode: "LOCAL",
  countryName: "本地开发环境",
  province: "本地内网",
  city: "本地开发环境",
  lat: null,
  lng: null,
  isLocalDev: true,
};

let searcherInstance: IP2Region | null = null;
let searcherInitFailed = false;

function getSearcher(): IP2Region | null {
  if (searcherInstance) return searcherInstance;
  if (searcherInitFailed) return null;
  try {
    searcherInstance = new IP2Region();
    return searcherInstance;
  } catch {
    searcherInitFailed = true;
    return null;
  }
}

export function closeGeoIpInstance(): void {
  if (searcherInstance) {
    try {
      searcherInstance.close();
    } catch {
      // ignore cleanup error
    }
    searcherInstance = null;
  }
}

/** Strips brackets / port / IPv4-mapped IPv6 prefix cleanly before validation. */
export function normalizeIpInput(rawIp: string | undefined | null): string | null {
  if (!rawIp) return null;
  let ip = rawIp.trim();
  if (!ip) return null;

  // Handle "[::1]:1234"
  if (ip.startsWith("[")) {
    const endBracket = ip.indexOf("]");
    if (endBracket > 1) {
      ip = ip.slice(1, endBracket);
    }
  } else if (ip.includes(".") && ip.includes(":")) {
    // Handle "1.2.3.4:5678" vs "::ffff:1.2.3.4"
    if (!ip.toLowerCase().startsWith("::ffff:")) {
      const lastColon = ip.lastIndexOf(":");
      if (lastColon > 0) {
        ip = ip.slice(0, lastColon);
      }
    }
  }

  if (ip.toLowerCase().startsWith("::ffff:")) {
    ip = ip.slice(7);
  }

  // Strip IPv6 zone id e.g. "fe80::1%eth0"
  const zoneIdx = ip.indexOf("%");
  if (zoneIdx !== -1) {
    ip = ip.slice(0, zoneIdx);
  }

  return isIP(ip) ? ip : null;
}

export function isPrivateOrLocalIp(ip: string | null): boolean {
  if (!ip) return true;
  const ver = isIP(ip);
  if (ver === 0) return true;

  if (ver === 4) {
    const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts as [number, number, number, number];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    return false;
  }

  // IPv6 local/private
  const lower = ip.toLowerCase();
  if (lower === "::" || lower === "::1") return true;
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // ULA fc00::/7
  if (/^fe[89ab][0-9a-f]:/i.test(lower) || lower.startsWith("fe80")) return true; // link-local
  return false;
}

function cleanField(val: string | undefined | null): string {
  if (!val || val === "0" || val.toLowerCase() === "reserved") return "";
  return val.trim();
}

/**
 * Resolves a client IP strictly in-memory to coarse country + city-center coordinates.
 * Never returns or stores the raw IP string.
 */
export function resolveGeoFromIp(rawIp: string | undefined | null): ResolvedGeoLocation {
  const ip = normalizeIpInput(rawIp);
  if (!ip || isPrivateOrLocalIp(ip)) {
    return { ...LOCAL_DEV_LOCATION };
  }

  const searcher = getSearcher();
  if (!searcher) {
    return {
      countryCode: "UNKNOWN",
      countryName: "其他地区",
      province: "",
      city: "其他地区",
      lat: 35.8617,
      lng: 104.1954,
      isLocalDev: false,
    };
  }

  try {
    const res = searcher.lookup(ip);
    if (!res) {
      return {
        countryCode: "UNKNOWN",
        countryName: "其他地区",
        province: "",
        city: "其他地区",
        lat: 35.8617,
        lng: 104.1954,
        isLocalDev: false,
      };
    }

    const rawCountryCode = cleanField(res.country?.code).toUpperCase();
    const rawCountryName = cleanField(res.country?.name);
    const rawProvince = cleanField(res.subdivisions?.[0]?.name);
    const rawCity = cleanField(res.city?.name);

    const rawRegion = res.extensions?.region;
    const regionText = typeof rawRegion === "string" ? rawRegion : "";
    if (
      !rawCountryName &&
      !rawProvince &&
      !rawCity &&
      regionText.toLowerCase().includes("reserved")
    ) {
      return { ...LOCAL_DEV_LOCATION };
    }
    if (rawProvince.includes("内网") || rawCity.includes("内网")) {
      return { ...LOCAL_DEV_LOCATION };
    }

    const isChina =
      rawCountryCode === "CN" ||
      rawCountryName === "中国" ||
      rawCountryName.toLowerCase() === "china";

    if (isChina) {
      const normCity = normalizeCnAdminName(rawCity);
      const normProv = normalizeCnAdminName(rawProvince);

      const directCoord = normCity ? CHINA_CITY_COORDS[normCity] : undefined;
      const provCapitalKey = normProv ? CHINA_PROVINCE_CAPITAL[normProv] : undefined;
      const provCoord = provCapitalKey ? CHINA_CITY_COORDS[provCapitalKey] : undefined;
      const fallbackCoord = COUNTRY_FALLBACK_COORDS.CN!;

      const chosenCoord = directCoord ?? provCoord ?? fallbackCoord;
      const displayCity =
        directCoord?.zhName ??
        (rawCity || (provCoord?.zhName ?? (rawProvince || "中国")));

      return {
        countryCode: "CN",
        countryName: "中国",
        province: rawProvince || displayCity,
        city: displayCity,
        lat: chosenCoord.lat,
        lng: chosenCoord.lng,
        isLocalDev: false,
      };
    }

    const countryFallback = rawCountryCode
      ? COUNTRY_FALLBACK_COORDS[rawCountryCode]
      : undefined;
    const countryNameZh = countryFallback?.countryZh ?? (rawCountryName || "海外地区");

    const cityCoord = rawCity
      ? GLOBAL_CITY_COORDS[rawCity.toLowerCase()]
      : undefined;
    const provCoord = rawProvince
      ? GLOBAL_CITY_COORDS[rawProvince.toLowerCase()]
      : undefined;

    const chosenCoord = cityCoord ?? provCoord ?? countryFallback;
    const displayCity =
      cityCoord?.zhName ??
      provCoord?.zhName ??
      (rawCity || rawProvince || countryFallback?.zhName || countryNameZh);

    return {
      countryCode: rawCountryCode || "GLOBAL",
      countryName: countryNameZh,
      province: rawProvince,
      city: displayCity,
      lat: chosenCoord?.lat ?? 20.0,
      lng: chosenCoord?.lng ?? 15.0,
      isLocalDev: false,
    };
  } catch {
    return {
      countryCode: "UNKNOWN",
      countryName: "其他地区",
      province: "",
      city: "其他地区",
      lat: 35.8617,
      lng: 104.1954,
      isLocalDev: false,
    };
  }
}
