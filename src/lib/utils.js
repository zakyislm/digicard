import LZString from "lz-string";

export function encodeData(data) {
  try {
    const jsonStr = JSON.stringify(data);
    return LZString.compressToEncodedURIComponent(jsonStr);
  } catch (e) {
    console.error("Failed to encode data", e);
    return null;
  }
}

export function decodeData(encodedStr) {
  if (!encodedStr) return null;
  try {
    const jsonStr = LZString.decompressFromEncodedURIComponent(encodedStr);
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error("Failed to decode data", e);
    return null;
  }
}
