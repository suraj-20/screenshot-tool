export const isValidHttpUrl = (str) => {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const normalizeUrl = (value) => {
  if (!value) return "";
  try {
    const hasProtocol = /^https?:\/\//i.test(value);
    return hasProtocol ? value : `https://${value}`;
  } catch {
    return value;
  }
};

// Fetch preview metadata from Microlink API
export async function fetchLinkPreview(targetUrl) {
  const endpoint = `https://api.microlink.io?url=${encodeURIComponent(
    targetUrl
  )}`;
  const res = await fetch(endpoint);
  if (!res.ok) throw new Error("Failed to fetch link preview");
  const data = await res.json();
  if (!data || data.status !== "success")
    throw new Error("No preview available");
  return data.data;
}

// Proxy images to make them CORS-safe for html2canvas
export function corsImage(url) {
  if (!url) return "";
  try {
    const u = new URL(url);
    return `https://images.weserv.nl/?url=${encodeURIComponent(
      u.host + u.pathname + u.search
    )}`;
  } catch {
    return url;
  }
}
