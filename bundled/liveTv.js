var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};

// providers/liveTv/catalog.ts
var catalog_exports = {};
__export(catalog_exports, {
  catalog: () => catalog,
  genres: () => genres
});
var catalog, genres;
var init_catalog = __esm({
  "providers/liveTv/catalog.ts"() {
    "use strict";
    catalog = [
      { title: "Sports & Live Events", filter: "sports:all" },
      { title: "TVGarden \u2014 India", filter: "tvgarden:in" },
      { title: "IPTV-Org \u2014 India", filter: "iptvorg:country:in" },
      { title: "Sun NXT (ClearKey)", filter: "sunxt:all" },
      { title: "PlayBox TV (India)", filter: "playbox:all" },
      { title: "DangalPlay", filter: "dangal:all" },
      { title: "Clown IPTV \u2014 India", filter: "clown:IN" },
      { title: "Clown IPTV \u2014 USA", filter: "clown:US" },
      { title: "Clown IPTV \u2014 UK", filter: "clown:UK" },
      { title: "Clown IPTV \u2014 PPV & Sports", filter: "clown:PPV" },
      { title: "Clown IPTV \u2014 Global", filter: "clown:ALL" },
      { title: "TVGarden \u2014 USA", filter: "tvgarden:us" },
      { title: "TVGarden \u2014 UK", filter: "tvgarden:uk" },
      { title: "IPTV-Org \u2014 Sports", filter: "iptvorg:cat:sports" },
      { title: "Pluto TV", filter: "pluto:all" }
    ];
    genres = [
      { title: "Clown IPTV \u2014 Canada", filter: "clown:CA" },
      { title: "Clown IPTV \u2014 Australia", filter: "clown:AU" },
      { title: "Clown IPTV \u2014 Germany", filter: "clown:DE" },
      { title: "Clown IPTV \u2014 France", filter: "clown:FR" },
      { title: "Clown IPTV \u2014 Spain", filter: "clown:ES" },
      { title: "Clown IPTV \u2014 Italy", filter: "clown:IT" },
      { title: "Clown IPTV \u2014 Brazil", filter: "clown:BR" },
      { title: "Clown IPTV \u2014 Turkey", filter: "clown:TR" },
      { title: "TVGarden \u2014 Canada", filter: "tvgarden:ca" },
      { title: "TVGarden \u2014 Australia", filter: "tvgarden:au" },
      { title: "TVGarden \u2014 Germany", filter: "tvgarden:de" },
      { title: "TVGarden \u2014 France", filter: "tvgarden:fr" },
      { title: "TVGarden \u2014 Japan", filter: "tvgarden:jp" },
      { title: "TVGarden \u2014 South Korea", filter: "tvgarden:kr" },
      { title: "TVGarden \u2014 UAE", filter: "tvgarden:ae" },
      { title: "TVGarden \u2014 Pakistan", filter: "tvgarden:pk" },
      { title: "TVGarden \u2014 Bangladesh", filter: "tvgarden:bd" },
      { title: "IPTV-Org \u2014 Movies", filter: "iptvorg:cat:movies" },
      { title: "IPTV-Org \u2014 News", filter: "iptvorg:cat:news" },
      { title: "IPTV-Org \u2014 Entertainment", filter: "iptvorg:cat:entertainment" },
      { title: "IPTV-Org \u2014 Kids", filter: "iptvorg:cat:kids" },
      { title: "IPTV-Org \u2014 Animation & Cartoons", filter: "iptvorg:cat:animation" },
      { title: "IPTV-Org \u2014 Music", filter: "iptvorg:cat:music" },
      { title: "IPTV-Org \u2014 USA", filter: "iptvorg:country:us" },
      { title: "IPTV-Org \u2014 UK", filter: "iptvorg:country:uk" },
      { title: "IPTV-Org \u2014 Canada", filter: "iptvorg:country:ca" }
    ];
  }
});

// providers/liveTv/crypto.ts
function decodeUtf8(bytes) {
  if (typeof TextDecoder === "function") {
    return new TextDecoder("utf-8").decode(bytes);
  }
  const CHUNK = 512;
  const chunks = [];
  const buf = new Array(CHUNK);
  let len = 0;
  let i = 0;
  while (i < bytes.length) {
    const b = bytes[i++];
    let cp = b;
    if (b >= 240 && i + 2 < bytes.length) {
      cp = (b & 7) << 18 | (bytes[i++] & 63) << 12 | (bytes[i++] & 63) << 6 | bytes[i++] & 63;
    } else if (b >= 224 && i + 1 < bytes.length) {
      cp = (b & 15) << 12 | (bytes[i++] & 63) << 6 | bytes[i++] & 63;
    } else if (b >= 192 && i < bytes.length) {
      cp = (b & 31) << 6 | bytes[i++] & 63;
    }
    if (cp > 65535) {
      cp -= 65536;
      buf[len++] = 55296 + (cp >> 10);
      if (len === CHUNK) {
        chunks.push(String.fromCharCode.apply(null, buf));
        len = 0;
      }
      buf[len++] = 56320 + (cp & 1023);
    } else {
      buf[len++] = cp;
    }
    if (len === CHUNK) {
      chunks.push(String.fromCharCode.apply(null, buf));
      len = 0;
    }
  }
  if (len > 0) {
    chunks.push(String.fromCharCode.apply(null, buf.slice(0, len)));
  }
  return chunks.join("");
}
function encodeUtf8(text) {
  const bytes = [];
  for (let i = 0; i < text.length; i++) {
    let cp = text.charCodeAt(i);
    if (cp >= 55296 && cp <= 56319 && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1);
      if (next >= 56320 && next <= 57343) {
        cp = 65536 + (cp - 55296 << 10) + (next - 56320);
        i++;
      }
    }
    if (cp < 128) {
      bytes.push(cp);
    } else if (cp < 2048) {
      bytes.push(192 | cp >> 6, 128 | cp & 63);
    } else if (cp < 65536) {
      bytes.push(224 | cp >> 12, 128 | cp >> 6 & 63, 128 | cp & 63);
    } else {
      bytes.push(
        240 | cp >> 18,
        128 | cp >> 12 & 63,
        128 | cp >> 6 & 63,
        128 | cp & 63
      );
    }
  }
  return new Uint8Array(bytes);
}
function decodeResponseText(data) {
  if (typeof data === "string") return data;
  if (!data) return "";
  if (ArrayBuffer.isView(data)) {
    return decodeUtf8(new Uint8Array(data.buffer, data.byteOffset, data.byteLength));
  }
  if (typeof ArrayBuffer !== "undefined" && data instanceof ArrayBuffer) {
    return decodeUtf8(new Uint8Array(data));
  }
  return String(data);
}
function base64Decode(input) {
  var _a, _b, _c, _d;
  const clean = input.replace(/[\r\n\s=]/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const out = new Uint8Array(clean.length * 3 >> 2);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = (_a = B64_REV[clean.charCodeAt(i)]) != null ? _a : 0;
    const c1 = (_b = B64_REV[clean.charCodeAt(i + 1)]) != null ? _b : 0;
    const c2 = i + 2 < clean.length ? (_c = B64_REV[clean.charCodeAt(i + 2)]) != null ? _c : -1 : -1;
    const c3 = i + 3 < clean.length ? (_d = B64_REV[clean.charCodeAt(i + 3)]) != null ? _d : -1 : -1;
    out[p++] = c0 << 2 | c1 >> 4;
    if (c2 >= 0) out[p++] = (c1 & 15) << 4 | c2 >> 2;
    if (c3 >= 0) out[p++] = (c2 & 3) << 6 | c3;
  }
  return p === out.length ? out : out.subarray(0, p);
}
function base64UrlEncode(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_ALPHA[b0 >> 2];
    out += B64_ALPHA[(b0 & 3) << 4 | b1 >> 4];
    if (i + 1 < bytes.length) out += B64_ALPHA[(b1 & 15) << 2 | b2 >> 6];
    if (i + 2 < bytes.length) out += B64_ALPHA[b2 & 63];
  }
  return out.replace(/\+/g, "-").replace(/\//g, "_");
}
function bytesToHex(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}
function hexToBytes(hex) {
  const out = new Uint8Array(hex.length >> 1);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}
function normalizeDrmHex(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.replace(/-/g, "").trim();
  if (!trimmed || /^null$/i.test(trimmed)) return null;
  if (/^[0-9a-f]{32}$/i.test(trimmed)) return trimmed.toLowerCase();
  try {
    const hex = bytesToHex(base64Decode(value));
    return /^[0-9a-f]{32}$/i.test(hex) ? hex.toLowerCase() : null;
  } catch (e) {
    return null;
  }
}
function mulSlow(a, b) {
  let res = 0;
  let aa = a;
  let bb = b;
  while (bb) {
    if (bb & 1) res ^= aa;
    aa = (aa << 1 ^ (aa & 128 ? 27 : 0)) & 255;
    bb >>= 1;
  }
  return res;
}
function expandAesKey(key) {
  const nk = key.length >> 2;
  const nr = nk + 6;
  const rk = new Uint8Array(16 * (nr + 1));
  rk.set(key);
  let i = nk;
  const temp = new Uint8Array(4);
  while (i < 4 * (nr + 1)) {
    temp[0] = rk[(i - 1) * 4];
    temp[1] = rk[(i - 1) * 4 + 1];
    temp[2] = rk[(i - 1) * 4 + 2];
    temp[3] = rk[(i - 1) * 4 + 3];
    if (i % nk === 0) {
      const t = temp[0];
      temp[0] = SBOX[temp[1]] ^ RCON[i / nk - 1];
      temp[1] = SBOX[temp[2]];
      temp[2] = SBOX[temp[3]];
      temp[3] = SBOX[t];
    } else if (nk > 6 && i % nk === 4) {
      temp[0] = SBOX[temp[0]];
      temp[1] = SBOX[temp[1]];
      temp[2] = SBOX[temp[2]];
      temp[3] = SBOX[temp[3]];
    }
    for (let j = 0; j < 4; j++) {
      rk[i * 4 + j] = rk[(i - nk) * 4 + j] ^ temp[j];
    }
    i++;
  }
  return { rk, nr };
}
function aesCbcDecrypt(ciphertext, key, iv) {
  if (ciphertext.length === 0 || ciphertext.length % 16 !== 0) {
    throw new Error("Invalid AES-CBC ciphertext length");
  }
  const { rk, nr } = expandAesKey(key);
  const out = new Uint8Array(ciphertext.length);
  const s = new Uint8Array(16);
  const nrOff = nr * 16;
  let prev0 = iv[0], prev1 = iv[1], prev2 = iv[2], prev3 = iv[3];
  let prev4 = iv[4], prev5 = iv[5], prev6 = iv[6], prev7 = iv[7];
  let prev8 = iv[8], prev9 = iv[9], prev10 = iv[10], prev11 = iv[11];
  let prev12 = iv[12], prev13 = iv[13], prev14 = iv[14], prev15 = iv[15];
  for (let offset = 0; offset < ciphertext.length; offset += 16) {
    const c0 = ciphertext[offset], c1 = ciphertext[offset + 1], c2 = ciphertext[offset + 2], c3 = ciphertext[offset + 3];
    const c4 = ciphertext[offset + 4], c5 = ciphertext[offset + 5], c6 = ciphertext[offset + 6], c7 = ciphertext[offset + 7];
    const c8 = ciphertext[offset + 8], c9 = ciphertext[offset + 9], c10 = ciphertext[offset + 10], c11 = ciphertext[offset + 11];
    const c12 = ciphertext[offset + 12], c13 = ciphertext[offset + 13], c14 = ciphertext[offset + 14], c15 = ciphertext[offset + 15];
    s[0] = c0 ^ rk[nrOff];
    s[1] = c1 ^ rk[nrOff + 1];
    s[2] = c2 ^ rk[nrOff + 2];
    s[3] = c3 ^ rk[nrOff + 3];
    s[4] = c4 ^ rk[nrOff + 4];
    s[5] = c5 ^ rk[nrOff + 5];
    s[6] = c6 ^ rk[nrOff + 6];
    s[7] = c7 ^ rk[nrOff + 7];
    s[8] = c8 ^ rk[nrOff + 8];
    s[9] = c9 ^ rk[nrOff + 9];
    s[10] = c10 ^ rk[nrOff + 10];
    s[11] = c11 ^ rk[nrOff + 11];
    s[12] = c12 ^ rk[nrOff + 12];
    s[13] = c13 ^ rk[nrOff + 13];
    s[14] = c14 ^ rk[nrOff + 14];
    s[15] = c15 ^ rk[nrOff + 15];
    for (let round = nr - 1; round >= 1; round--) {
      let t2 = s[13];
      s[13] = s[9];
      s[9] = s[5];
      s[5] = s[1];
      s[1] = t2;
      t2 = s[2];
      s[2] = s[10];
      s[10] = t2;
      t2 = s[6];
      s[6] = s[14];
      s[14] = t2;
      t2 = s[3];
      s[3] = s[7];
      s[7] = s[11];
      s[11] = s[15];
      s[15] = t2;
      const rOff = round * 16;
      for (let i = 0; i < 16; i += 4) {
        const a0 = INV_SBOX[s[i]] ^ rk[rOff + i];
        const a1 = INV_SBOX[s[i + 1]] ^ rk[rOff + i + 1];
        const a2 = INV_SBOX[s[i + 2]] ^ rk[rOff + i + 2];
        const a3 = INV_SBOX[s[i + 3]] ^ rk[rOff + i + 3];
        s[i] = MUL_0E[a0] ^ MUL_0B[a1] ^ MUL_0D[a2] ^ MUL_09[a3];
        s[i + 1] = MUL_09[a0] ^ MUL_0E[a1] ^ MUL_0B[a2] ^ MUL_0D[a3];
        s[i + 2] = MUL_0D[a0] ^ MUL_09[a1] ^ MUL_0E[a2] ^ MUL_0B[a3];
        s[i + 3] = MUL_0B[a0] ^ MUL_0D[a1] ^ MUL_09[a2] ^ MUL_0E[a3];
      }
    }
    let t = s[13];
    s[13] = s[9];
    s[9] = s[5];
    s[5] = s[1];
    s[1] = t;
    t = s[2];
    s[2] = s[10];
    s[10] = t;
    t = s[6];
    s[6] = s[14];
    s[14] = t;
    t = s[3];
    s[3] = s[7];
    s[7] = s[11];
    s[11] = s[15];
    s[15] = t;
    out[offset] = INV_SBOX[s[0]] ^ rk[0] ^ prev0;
    out[offset + 1] = INV_SBOX[s[1]] ^ rk[1] ^ prev1;
    out[offset + 2] = INV_SBOX[s[2]] ^ rk[2] ^ prev2;
    out[offset + 3] = INV_SBOX[s[3]] ^ rk[3] ^ prev3;
    out[offset + 4] = INV_SBOX[s[4]] ^ rk[4] ^ prev4;
    out[offset + 5] = INV_SBOX[s[5]] ^ rk[5] ^ prev5;
    out[offset + 6] = INV_SBOX[s[6]] ^ rk[6] ^ prev6;
    out[offset + 7] = INV_SBOX[s[7]] ^ rk[7] ^ prev7;
    out[offset + 8] = INV_SBOX[s[8]] ^ rk[8] ^ prev8;
    out[offset + 9] = INV_SBOX[s[9]] ^ rk[9] ^ prev9;
    out[offset + 10] = INV_SBOX[s[10]] ^ rk[10] ^ prev10;
    out[offset + 11] = INV_SBOX[s[11]] ^ rk[11] ^ prev11;
    out[offset + 12] = INV_SBOX[s[12]] ^ rk[12] ^ prev12;
    out[offset + 13] = INV_SBOX[s[13]] ^ rk[13] ^ prev13;
    out[offset + 14] = INV_SBOX[s[14]] ^ rk[14] ^ prev14;
    out[offset + 15] = INV_SBOX[s[15]] ^ rk[15] ^ prev15;
    prev0 = c0;
    prev1 = c1;
    prev2 = c2;
    prev3 = c3;
    prev4 = c4;
    prev5 = c5;
    prev6 = c6;
    prev7 = c7;
    prev8 = c8;
    prev9 = c9;
    prev10 = c10;
    prev11 = c11;
    prev12 = c12;
    prev13 = c13;
    prev14 = c14;
    prev15 = c15;
  }
  const pad = out[out.length - 1];
  if (pad < 1 || pad > 16) throw new Error("Invalid PKCS7 padding");
  for (let i = out.length - pad; i < out.length; i++) {
    if (out[i] !== pad) throw new Error("Invalid PKCS7 padding");
  }
  return out.subarray(0, out.length - pad);
}
function decryptPlaylistPayload(content) {
  const trimmed = content.trim();
  if (trimmed.startsWith("#EXTM3U") || trimmed.startsWith("#EXTINF") || trimmed.startsWith("#DATE") || trimmed.startsWith("#KODIPROP") || trimmed.length < 79) {
    return content;
  }
  const prefix = trimmed.slice(0, 3);
  const suffix = trimmed.slice(trimmed.length - 3);
  const shift = parseInt(trimmed[3], 16);
  if (prefix.split("").reverse().join("") === suffix && !Number.isNaN(shift) && shift >= 0 && shift <= 15) {
    const hexStr = trimmed.slice(4, trimmed.length - 3);
    if (hexStr.length >= 64 && hexStr.length % 2 === 0 && /^[0-9a-fA-F]+$/.test(hexStr)) {
      try {
        const rotated = shift === 0 ? hexStr : hexStr.slice(shift) + hexStr.slice(0, shift);
        const raw = hexToBytes(rotated);
        const key = raw.subarray(0, 16);
        const iv = raw.subarray(16, 32);
        const decrypted = decodeUtf8(aesCbcDecrypt(raw, key, iv));
        const extIndex = decrypted.indexOf("#EXT");
        return extIndex >= 0 ? decrypted.slice(extIndex) : decrypted;
      } catch (e) {
      }
    }
  }
  try {
    const part1 = trimmed.slice(0, 10);
    const ivB64 = trimmed.slice(10, 34);
    const part2 = trimmed.slice(34, trimmed.length - 54);
    const keyB64 = trimmed.slice(trimmed.length - 54, trimmed.length - 10);
    const part3 = trimmed.slice(trimmed.length - 10);
    const iv = base64Decode(ivB64);
    const key = base64Decode(keyB64);
    const ct = base64Decode(part1 + part2 + part3);
    return decodeUtf8(aesCbcDecrypt(ct, key, iv));
  } catch (e) {
    return content;
  }
}
var B64_ALPHA, B64_REV, SBOX, INV_SBOX, RCON, MUL_09, MUL_0B, MUL_0D, MUL_0E;
var init_crypto = __esm({
  "providers/liveTv/crypto.ts"() {
    "use strict";
    B64_ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    B64_REV = new Int16Array(128).fill(-1);
    for (let i = 0; i < B64_ALPHA.length; i++) B64_REV[B64_ALPHA.charCodeAt(i)] = i;
    SBOX = new Uint8Array([
      99,
      124,
      119,
      123,
      242,
      107,
      111,
      197,
      48,
      1,
      103,
      43,
      254,
      215,
      171,
      118,
      202,
      130,
      201,
      125,
      250,
      89,
      71,
      240,
      173,
      212,
      162,
      175,
      156,
      164,
      114,
      192,
      183,
      253,
      147,
      38,
      54,
      63,
      247,
      204,
      52,
      165,
      229,
      241,
      113,
      216,
      49,
      21,
      4,
      199,
      35,
      195,
      24,
      150,
      5,
      154,
      7,
      18,
      128,
      226,
      235,
      39,
      178,
      117,
      9,
      131,
      44,
      26,
      27,
      110,
      90,
      160,
      82,
      59,
      214,
      179,
      41,
      227,
      47,
      132,
      83,
      209,
      0,
      237,
      32,
      252,
      177,
      91,
      106,
      203,
      190,
      57,
      74,
      76,
      88,
      207,
      208,
      239,
      170,
      251,
      67,
      77,
      51,
      133,
      69,
      249,
      2,
      127,
      80,
      60,
      159,
      168,
      81,
      163,
      64,
      143,
      146,
      157,
      56,
      245,
      188,
      182,
      218,
      33,
      16,
      255,
      243,
      210,
      205,
      12,
      19,
      236,
      95,
      151,
      68,
      23,
      196,
      167,
      126,
      61,
      100,
      93,
      25,
      115,
      96,
      129,
      79,
      220,
      34,
      42,
      144,
      136,
      70,
      238,
      184,
      20,
      222,
      94,
      11,
      219,
      224,
      50,
      58,
      10,
      73,
      6,
      36,
      92,
      194,
      211,
      172,
      98,
      145,
      149,
      228,
      121,
      231,
      200,
      55,
      109,
      141,
      213,
      78,
      169,
      108,
      86,
      244,
      234,
      101,
      122,
      174,
      8,
      186,
      120,
      37,
      46,
      28,
      166,
      180,
      198,
      232,
      221,
      116,
      31,
      75,
      189,
      139,
      138,
      112,
      62,
      181,
      102,
      72,
      3,
      246,
      14,
      97,
      53,
      87,
      185,
      134,
      193,
      29,
      158,
      225,
      248,
      152,
      17,
      105,
      217,
      142,
      148,
      155,
      30,
      135,
      233,
      206,
      85,
      40,
      223,
      140,
      161,
      137,
      13,
      191,
      230,
      66,
      104,
      65,
      153,
      45,
      15,
      176,
      84,
      187,
      22
    ]);
    INV_SBOX = new Uint8Array(256);
    for (let i = 0; i < 256; i++) INV_SBOX[SBOX[i]] = i;
    RCON = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
    MUL_09 = new Uint8Array(256);
    MUL_0B = new Uint8Array(256);
    MUL_0D = new Uint8Array(256);
    MUL_0E = new Uint8Array(256);
    for (let i = 0; i < 256; i++) {
      MUL_09[i] = mulSlow(i, 9);
      MUL_0B[i] = mulSlow(i, 11);
      MUL_0D[i] = mulSlow(i, 13);
      MUL_0E[i] = mulSlow(i, 14);
    }
  }
});

// providers/liveTv/m3u.ts
function setHeader(headers, name, value) {
  const trimmedName = name.trim();
  const trimmedValue = value.trim();
  if (!trimmedName || !trimmedValue || /[\r\n]/.test(trimmedName + trimmedValue)) return;
  const canonical = HEADER_ALIASES[trimmedName.toLowerCase()] || trimmedName;
  const existing = Object.keys(headers).find((k) => k.toLowerCase() === canonical.toLowerCase());
  if (existing) delete headers[existing];
  headers[canonical] = trimmedValue;
}
function safeDecodeParam(value) {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch (e) {
    return value;
  }
}
function splitUrlAndPipeHeaders(rawUrl, headers) {
  const pipe = rawUrl.indexOf("|");
  const url = (pipe < 0 ? rawUrl : rawUrl.slice(0, pipe)).trim();
  if (pipe >= 0) {
    const query = rawUrl.slice(pipe + 1);
    for (const pair of query.split("&")) {
      if (!pair) continue;
      const eq = pair.indexOf("=");
      if (eq <= 0) continue;
      const key = safeDecodeParam(pair.slice(0, eq));
      const val = safeDecodeParam(pair.slice(eq + 1));
      setHeader(headers, key, val);
    }
  }
  const signed = url.match(/^https?:\/\/([^/?#]+)[^?#]*\?([^#]*)/i);
  if (signed && /(?:^|\.)cdn\.jio\.com$/i.test(signed[1])) {
    for (const pair of signed[2].split("&")) {
      const eq = pair.indexOf("=");
      if (eq > 0 && pair.slice(0, eq) === "__hdnea__") {
        const token = safeDecodeParam(pair.slice(eq + 1));
        if (token) {
          const cookieKey = Object.keys(headers).find((k) => k.toLowerCase() === "cookie");
          const current = cookieKey ? headers[cookieKey] : "";
          if (!/(?:^|;\s*)__hdnea__=/.test(current)) {
            setHeader(headers, "Cookie", (current ? current + "; " : "") + "__hdnea__=" + token);
          }
        }
        break;
      }
    }
  }
  return url;
}
function parseExtInf(line) {
  const attrs = {};
  const attrRe = /([\w-]+)="([^"]*)"/g;
  let match;
  while (match = attrRe.exec(line)) {
    attrs[match[1]] = match[2];
  }
  let quoted = false;
  let comma = -1;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') quoted = !quoted;
    else if (line[i] === "," && !quoted) {
      comma = i;
      break;
    }
  }
  const title = (comma >= 0 ? line.slice(comma + 1).trim() : "") || (attrs["tvg-name"] || "").trim();
  if (!title) return null;
  const group = (attrs["group-title"] || "").trim() || "Other";
  const rawId = (attrs["tvg-id"] || "").trim();
  const norm = title.toLowerCase().replace(/\s+/g, " ").trim();
  return {
    id: `${rawId}:${norm}`,
    title,
    logo: (attrs["tvg-logo"] || "").trim(),
    group
  };
}
function parseM3U(text) {
  const cleaned = text.replace(/^\uFEFF/, "");
  const out = [];
  let current;
  let pendingHeaders = {};
  let pendingManifestType;
  let pendingLicenseType;
  let pendingLicenseKey;
  const resetPending = () => {
    pendingHeaders = {};
    pendingManifestType = void 0;
    pendingLicenseType = void 0;
    pendingLicenseKey = void 0;
  };
  let start = 0;
  while (start <= cleaned.length) {
    let end = cleaned.indexOf("\n", start);
    if (end < 0) end = cleaned.length;
    const rawLine = cleaned.slice(start, end);
    start = end + 1;
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("#EXTINF:")) {
      const info = parseExtInf(line);
      if (!info) {
        current = void 0;
        resetPending();
        continue;
      }
      current = __spreadValues(__spreadValues(__spreadValues(__spreadProps(__spreadValues({}, info), {
        url: "",
        headers: __spreadValues({}, pendingHeaders)
      }), pendingManifestType ? { manifestType: pendingManifestType } : {}), pendingLicenseType ? { licenseType: pendingLicenseType } : {}), pendingLicenseKey ? { licenseKey: pendingLicenseKey } : {});
      resetPending();
    } else if (line.startsWith("#KODIPROP:")) {
      const val = line.slice(10);
      const eq = val.indexOf("=");
      if (eq > 0) {
        const prop = val.slice(0, eq).trim();
        const value = val.slice(eq + 1).trim();
        const target = current;
        if (prop === "inputstream.adaptive.manifest_type") {
          if (value === "mpd" || value === "hls" || value === "mp4") {
            if (target) target.manifestType = value;
            else pendingManifestType = value;
          }
        } else if (prop === "inputstream.adaptive.license_type") {
          if (target) target.licenseType = value;
          else pendingLicenseType = value;
        } else if (prop === "inputstream.adaptive.license_key") {
          if (target) target.licenseKey = value;
          else pendingLicenseKey = value;
        }
      }
    } else if (line.startsWith("#EXTHTTP:")) {
      try {
        const parsed = JSON.parse(line.slice(9));
        if (parsed && typeof parsed === "object") {
          const targetHeaders = current ? current.headers : pendingHeaders;
          for (const [k, v] of Object.entries(parsed)) {
            if (typeof v === "string") setHeader(targetHeaders, k, v);
          }
        }
      } catch (e) {
      }
    } else if (line.startsWith("#EXTVLCOPT:")) {
      const val = line.slice(11);
      const eq = val.indexOf("=");
      if (eq > 0) {
        const key = val.slice(0, eq).trim();
        const content = val.slice(eq + 1).trim();
        const targetHeaders = current ? current.headers : pendingHeaders;
        if (key === "http-extra-headers") {
          for (const part of content.split(/\\r\\n|\\n/)) {
            const colon = part.indexOf(":");
            if (colon > 0) setHeader(targetHeaders, part.slice(0, colon), part.slice(colon + 1));
          }
        } else if (key === "http-user-agent" || key === "http-referrer" || key === "http-cookie") {
          setHeader(targetHeaders, key.slice(5), content);
        }
      }
    } else if (current && /^https?:\/\//i.test(line)) {
      current.url = splitUrlAndPipeHeaders(line, current.headers);
      out.push(current);
      current = void 0;
      resetPending();
    } else if (!line.startsWith("#")) {
      resetPending();
    }
  }
  return out;
}
function extractPrefixRegion(title) {
  const match = title.match(/^([A-Z0-9&+.-]{2,8})\s*[|:\-]\s*/);
  return match ? match[1] : "OTHER";
}
function scanLargeM3U(text, options) {
  var _a;
  const region = options.region ? options.region.toUpperCase() : "";
  const query = options.query ? options.query.trim().toLowerCase() : "";
  const limit = (_a = options.limit) != null ? _a : 500;
  const out = [];
  let pos = 0;
  while (pos < text.length && out.length < limit) {
    const extIdx = text.indexOf("#EXTINF:", pos);
    if (extIdx < 0) break;
    const nl1 = text.indexOf("\n", extIdx);
    if (nl1 < 0) break;
    const extLine = text.slice(extIdx, nl1).trim();
    let nextStart = nl1 + 1;
    let urlLine = "";
    for (let step = 0; step < 6 && nextStart < text.length; step++) {
      const lineStart = nextStart;
      let nl2 = text.indexOf("\n", lineStart);
      if (nl2 < 0) nl2 = text.length;
      const candidate = text.slice(lineStart, nl2).trim();
      nextStart = nl2 + 1;
      if (!candidate) continue;
      if (candidate.startsWith("#EXTINF:")) {
        nextStart = lineStart;
        break;
      }
      if (/^https?:\/\//i.test(candidate)) {
        urlLine = candidate;
        break;
      }
    }
    pos = nextStart;
    if (!urlLine) continue;
    const comma = extLine.lastIndexOf(",");
    const title = comma >= 0 ? extLine.slice(comma + 1).trim() : "";
    if (!title) continue;
    const prefix = extractPrefixRegion(title);
    if (prefix === "XXX" || /\b(xxx|porn|adult|18\+)\b/i.test(title)) continue;
    if (region && region !== "ALL" && prefix !== region) continue;
    if (query && !title.toLowerCase().includes(query)) continue;
    const logoMatch = extLine.match(/tvg-logo="([^"]*)"/);
    const headers = {};
    const url = splitUrlAndPipeHeaders(urlLine, headers);
    out.push({
      id: `:${title.toLowerCase().replace(/\s+/g, " ").trim()}`,
      title,
      logo: logoMatch ? logoMatch[1].trim() : "",
      group: prefix === "OTHER" ? "Global" : prefix,
      url,
      headers
    });
  }
  return out;
}
function parseInlineClearKeys(raw) {
  const clearKeys = {};
  for (const pair of raw.split(",")) {
    const colon = pair.indexOf(":");
    if (colon <= 0) continue;
    const kid = normalizeDrmHex(pair.slice(0, colon));
    const key = normalizeDrmHex(pair.slice(colon + 1));
    if (!kid || !key) return void 0;
    clearKeys[kid] = key;
  }
  return Object.keys(clearKeys).length ? clearKeys : void 0;
}
function parseJwkClearKeys(payload) {
  const keys = payload == null ? void 0 : payload.keys;
  if (!Array.isArray(keys)) return void 0;
  const clearKeys = {};
  for (const item of keys) {
    if (!item || typeof item !== "object") continue;
    const entry = item;
    const kid = normalizeDrmHex(entry.kid);
    const key = normalizeDrmHex(entry.k);
    if (kid && key) clearKeys[kid] = key;
  }
  return Object.keys(clearKeys).length ? clearKeys : void 0;
}
var HEADER_ALIASES;
var init_m3u = __esm({
  "providers/liveTv/m3u.ts"() {
    "use strict";
    init_crypto();
    HEADER_ALIASES = {
      cookie: "Cookie",
      origin: "Origin",
      referer: "Referer",
      referrer: "Referer",
      "user-agent": "User-Agent"
    };
  }
});

// providers/liveTv/sources.ts
function encodeLinkRef(ref) {
  return LINK_PREFIX + base64UrlEncode(encodeUtf8(JSON.stringify(ref)));
}
function decodeLinkRef(link) {
  if (!link.startsWith(LINK_PREFIX)) {
    throw new Error("Live TV: invalid channel link");
  }
  const json = decodeResponseText(base64Decode(link.slice(LINK_PREFIX.length)));
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed.t !== "string" || typeof parsed.src !== "string") {
    throw new Error("Live TV: malformed channel link");
  }
  return parsed;
}
function channelImage(image, layout = "card", countryFallback) {
  const trimmed = (image || "").trim();
  const raw = /^https?:\/\//i.test(trimmed) ? trimmed : countryFallback ? `https://flagcdn.com/w320/${countryFallback === "uk" ? "gb" : countryFallback}.png` : FALLBACK_LOGO;
  if (raw === FALLBACK_LOGO) return FALLBACK_LOGO;
  const size = layout === "poster" ? "&w=300&h=450&fit=contain" : layout === "backdrop" ? "&w=1280&h=720&fit=contain" : "&w=400&h=300&fit=contain";
  return "https://wsrv.nl/?url=" + encodeURIComponent(raw) + size + "&bg=grey&cbg=grey";
}
function normalizeTitle(title) {
  return title.toLowerCase().replace(/\s+/g, " ").trim();
}
function getCached(key) {
  const hit = memCache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  return void 0;
}
function setCached(key, value) {
  memCache.set(key, { at: Date.now(), value });
  return value;
}
function fetchText(url, providerContext, signal, timeout = 15e3) {
  return __async(this, null, function* () {
    var _a;
    const ua = ((_a = providerContext == null ? void 0 : providerContext.commonHeaders) == null ? void 0 : _a["User-Agent"]) || DEFAULT_UA;
    const res = yield providerContext.axios.get(url, {
      signal,
      timeout,
      responseType: "text",
      headers: {
        "User-Agent": ua,
        Accept: "*/*",
        "Cache-Control": "no-cache"
      }
    });
    return decodeResponseText(res.data);
  });
}
function fetchJson(url, providerContext, signal, headers, timeout = 15e3) {
  return __async(this, null, function* () {
    var _a;
    const ua = ((_a = providerContext == null ? void 0 : providerContext.commonHeaders) == null ? void 0 : _a["User-Agent"]) || DEFAULT_UA;
    const res = yield providerContext.axios.get(url, {
      signal,
      timeout,
      responseType: "arraybuffer",
      headers: __spreadValues({
        "User-Agent": ua,
        Accept: "application/json"
      }, headers)
    });
    const text = decodeResponseText(res.data);
    return typeof res.data === "object" && !ArrayBuffer.isView(res.data) && !(res.data instanceof ArrayBuffer) ? res.data : JSON.parse(text);
  });
}
function mergeParsedSources(src, sourceLabel, items, countryFallback) {
  const map = /* @__PURE__ */ new Map();
  for (const item of items) {
    const norm = normalizeTitle(item.title);
    if (!norm) continue;
    const key = `${src}:${norm}`;
    const existing = map.get(key);
    if (existing) {
      existing.variants.push(item);
      if (!existing.logo && item.logo) {
        existing.logo = item.logo;
        existing.linkRef.i = item.logo;
      }
      continue;
    }
    const logo = item.logo || (countryFallback ? `https://flagcdn.com/w320/${countryFallback === "uk" ? "gb" : countryFallback}.png` : "");
    const linkRef = __spreadValues(__spreadValues(__spreadValues(__spreadValues({
      src,
      id: item.id,
      t: item.title,
      g: item.group,
      i: logo,
      u: item.url
    }, Object.keys(item.headers).length ? { h: item.headers } : {}), item.manifestType ? { mt: item.manifestType } : {}), item.licenseType ? { lt: item.licenseType } : {}), item.licenseKey ? { lk: item.licenseKey } : {});
    map.set(key, {
      key,
      title: item.title,
      group: item.group,
      logo,
      sourceLabel,
      linkRef,
      variants: [item]
    });
  }
  return Array.from(map.values());
}
function loadM3USource(src, sourceLabel, url, providerContext, signal, decrypt = false) {
  return __async(this, null, function* () {
    const cacheKey = `m3u:${src}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;
    const raw = yield fetchText(url, providerContext, signal, 2e4);
    const text = decrypt ? decryptPlaylistPayload(raw) : raw;
    const parsed = parseM3U(text);
    return setCached(cacheKey, mergeParsedSources(src, sourceLabel, parsed));
  });
}
function loadTvGarden(cc, providerContext, signal) {
  return __async(this, null, function* () {
    var _a;
    const code = cc.toLowerCase();
    const src = `tvgarden:${code}`;
    const cacheKey = `m3u:${src}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;
    const list = yield fetchJson(
      URLS.tvgarden(code),
      providerContext,
      signal
    );
    if (!Array.isArray(list)) return [];
    const flag = `https://flagcdn.com/w320/${code === "uk" ? "gb" : code}.png`;
    const sourceLabel = `TVGarden (${code.toUpperCase()})`;
    const entries = [];
    for (const ch of list) {
      const title = (ch.name || "").trim();
      const streams = Array.isArray((_a = ch.sources) == null ? void 0 : _a.streams) ? ch.sources.streams.filter((u) => typeof u === "string" && /^https?:\/\//i.test(u)) : [];
      if (!title || !streams.length) continue;
      const id = `${ch.nanoid || ""}:${normalizeTitle(title)}`;
      const group = `TVGarden ${code.toUpperCase()}`;
      const variants = streams.map((u) => ({
        id,
        title,
        logo: flag,
        group,
        url: u,
        headers: {}
      }));
      entries.push({
        key: `${src}:${normalizeTitle(title)}`,
        title,
        group,
        logo: flag,
        sourceLabel,
        linkRef: {
          src,
          id,
          t: title,
          g: group,
          i: flag,
          u: streams[0],
          urls: streams.slice(0, 4)
        },
        variants
      });
    }
    return setCached(cacheKey, entries);
  });
}
function loadPluto(providerContext, signal) {
  return __async(this, null, function* () {
    var _a, _b, _c, _d, _e, _f, _g;
    const boot = yield fetchJson(URLS.plutoBoot, providerContext, signal);
    const channelsBase = (_a = boot == null ? void 0 : boot.servers) == null ? void 0 : _a.channels;
    const stitcher = (_b = boot == null ? void 0 : boot.servers) == null ? void 0 : _b.stitcher;
    if (!channelsBase || !stitcher || !boot.sessionToken) return [];
    const res = yield fetchJson(
      `${channelsBase}/v2/guide/channels?sort=number:asc`,
      providerContext,
      signal,
      { Authorization: `Bearer ${boot.sessionToken}` }
    );
    const rows = Array.isArray(res == null ? void 0 : res.data) ? res.data : [];
    const authHeaders = { Authorization: `Bearer ${boot.sessionToken}` };
    const entries = [];
    for (const ch of rows) {
      const title = (ch.name || "").trim();
      const path = (_c = ch.stitched) == null ? void 0 : _c.path;
      if (!title || !path) continue;
      const isDash = ((_d = ch.stitched) == null ? void 0 : _d.type) === "dash" || ((_e = ch.stitched) == null ? void 0 : _e.type) === "mpd";
      const baseStitch = isDash && boot.servers.stitcherDash ? boot.servers.stitcherDash : stitcher;
      const url = `${baseStitch}/v2${path}`;
      const logo = ((_g = (_f = ch.images) == null ? void 0 : _f[0]) == null ? void 0 : _g.url) || "";
      const group = (ch.category || "").trim() || "Pluto TV";
      const id = `${ch.id}:${normalizeTitle(title)}`;
      entries.push({
        key: `pluto:${normalizeTitle(title)}`,
        title,
        group,
        logo,
        sourceLabel: "Pluto TV",
        linkRef: {
          src: "pluto",
          id,
          t: title,
          g: group,
          i: logo,
          u: url,
          h: authHeaders,
          mt: isDash ? "mpd" : "hls"
        },
        variants: [
          {
            id,
            title,
            logo,
            group,
            url,
            headers: authHeaders,
            manifestType: isDash ? "mpd" : "hls"
          }
        ]
      });
    }
    return entries;
  });
}
function loadClown(region, providerContext, signal, query, limit = 400) {
  return __async(this, null, function* () {
    let raw = getCached("raw:clown");
    if (!raw) {
      raw = yield fetchText(URLS.clown, providerContext, signal, 25e3);
      setCached("raw:clown", raw);
    }
    const parsed = scanLargeM3U(raw, { region, query, limit });
    return mergeParsedSources("clown", "Clown IPTV", parsed);
  });
}
function loadSportsAggregate(providerContext, signal) {
  return __async(this, null, function* () {
    const results = yield Promise.allSettled([
      loadM3USource("sony", "Sony Sports", URLS.sony, providerContext, signal, false),
      loadM3USource("fancode", "FanCode", URLS.fancode, providerContext, signal, false),
      loadM3USource("iptvorg:cat:sports", "IPTV-Org Sports", URLS.iptvCat("sports"), providerContext, signal, false),
      loadClown("PPV", providerContext, signal, void 0, 200)
    ]);
    const out = [];
    for (const r of results) {
      if (r.status === "fulfilled") out.push(...r.value);
    }
    return out;
  });
}
function fetchChannelsForFilter(filter, providerContext, signal) {
  return __async(this, null, function* () {
    if (filter === "sports:all") {
      return loadSportsAggregate(providerContext, signal);
    }
    if (filter === "playbox:all") {
      return loadM3USource("playbox", "PlayBox TV", URLS.playbox, providerContext, signal, true);
    }
    if (filter === "dangal:all") {
      return loadM3USource("dangal", "DangalPlay", URLS.dangal, providerContext, signal, true);
    }
    if (filter === "sunxt:all") {
      return loadM3USource("sunxt", "Sun NXT", URLS.sunxt, providerContext, signal, false);
    }
    if (filter.startsWith("clown:")) {
      const region = filter.slice(6) || "IN";
      return loadClown(region, providerContext, signal, void 0, region === "ALL" ? 500 : 1200);
    }
    if (filter.startsWith("tvgarden:")) {
      const cc = filter.slice(9) || "in";
      return loadTvGarden(cc, providerContext, signal);
    }
    if (filter.startsWith("iptvorg:cat:")) {
      const cat = filter.slice(12);
      return loadM3USource(filter, `IPTV-Org (${cat})`, URLS.iptvCat(cat), providerContext, signal, false);
    }
    if (filter.startsWith("iptvorg:country:")) {
      const cc = filter.slice(16);
      return loadM3USource(filter, `IPTV-Org (${cc.toUpperCase()})`, URLS.iptvCountry(cc), providerContext, signal, false);
    }
    if (filter === "pluto:all") {
      const rows = yield loadPluto(providerContext, signal);
      if (!rows.length) {
        throw new Error("Pluto TV returned no channels in your current region.");
      }
      return rows;
    }
    return loadTvGarden("in", providerContext, signal);
  });
}
function searchAllSources(query, providerContext, signal) {
  return __async(this, null, function* () {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    const tasks = [
      loadM3USource("sony", "Sony Sports", URLS.sony, providerContext, signal, false),
      loadM3USource("fancode", "FanCode", URLS.fancode, providerContext, signal, false),
      loadM3USource("sunxt", "Sun NXT", URLS.sunxt, providerContext, signal, false),
      loadM3USource("playbox", "PlayBox TV", URLS.playbox, providerContext, signal, true),
      loadM3USource("dangal", "DangalPlay", URLS.dangal, providerContext, signal, true),
      loadTvGarden("in", providerContext, signal),
      loadTvGarden("us", providerContext, signal),
      loadTvGarden("uk", providerContext, signal),
      loadM3USource("iptvorg:country:in", "IPTV-Org (IN)", URLS.iptvCountry("in"), providerContext, signal, false),
      loadM3USource("iptvorg:cat:sports", "IPTV-Org (Sports)", URLS.iptvCat("sports"), providerContext, signal, false),
      loadM3USource("iptvorg:cat:news", "IPTV-Org (News)", URLS.iptvCat("news"), providerContext, signal, false),
      loadM3USource("iptvorg:cat:entertainment", "IPTV-Org (Entertainment)", URLS.iptvCat("entertainment"), providerContext, signal, false),
      loadM3USource("iptvorg:cat:movies", "IPTV-Org (Movies)", URLS.iptvCat("movies"), providerContext, signal, false),
      loadM3USource("iptvorg:cat:music", "IPTV-Org (Music)", URLS.iptvCat("music"), providerContext, signal, false),
      loadM3USource("iptvorg:cat:kids", "IPTV-Org (Kids)", URLS.iptvCat("kids"), providerContext, signal, false),
      loadM3USource("iptvorg:cat:animation", "IPTV-Org (Cartoons)", URLS.iptvCat("animation"), providerContext, signal, false),
      loadClown("ALL", providerContext, signal, needle, 120)
    ];
    const settled = yield Promise.allSettled(tasks);
    const matches = [];
    const seen = /* @__PURE__ */ new Set();
    for (const res of settled) {
      if (res.status !== "fulfilled") continue;
      for (const item of res.value) {
        if (!item.title.toLowerCase().includes(needle) && !item.group.toLowerCase().includes(needle)) {
          continue;
        }
        const dedupKey = `${item.sourceLabel}:${normalizeTitle(item.title)}`;
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);
        matches.push(item);
      }
    }
    return matches.sort((a, b) => {
      const aTamil = /\b(?:tamil|sun\s*tv|vijay|zee\s*tamil|colors\s*tamil|ktv|kalaignar|jaya|polimer|thanthi)\b/i.test(a.title) ? 0 : 1;
      const bTamil = /\b(?:tamil|sun\s*tv|vijay|zee\s*tamil|colors\s*tamil|ktv|kalaignar|jaya|polimer|thanthi)\b/i.test(b.title) ? 0 : 1;
      if (aTamil !== bTamil) return aTamil - bTamil;
      const aStarts = a.title.toLowerCase().startsWith(needle) ? 0 : 1;
      const bStarts = b.title.toLowerCase().startsWith(needle) ? 0 : 1;
      return aStarts - bStarts;
    });
  });
}
function resolveSourceVariants(ref, providerContext, signal) {
  return __async(this, null, function* () {
    var _a;
    const fallbackVariant = ref.u ? [
      {
        id: ref.id,
        title: ref.t,
        logo: ref.i,
        group: ref.g,
        url: ref.u,
        headers: ref.h || {},
        manifestType: ref.mt,
        licenseType: ref.lt,
        licenseKey: ref.lk
      }
    ] : [];
    if (ref.src === "clown") {
      return { sourceLabel: "Clown IPTV", variants: fallbackVariant };
    }
    if (ref.src.startsWith("tvgarden:") && ((_a = ref.urls) == null ? void 0 : _a.length)) {
      const code = ref.src.slice(9).toUpperCase();
      return {
        sourceLabel: `TVGarden (${code})`,
        variants: ref.urls.map((u) => ({
          id: ref.id,
          title: ref.t,
          logo: ref.i,
          group: ref.g,
          url: u,
          headers: {}
        }))
      };
    }
    try {
      const list = yield fetchChannelsForFilter(
        ref.src === "playbox" || ref.src === "dangal" || ref.src === "sunxt" || ref.src === "pluto" ? `${ref.src}:all` : ref.src === "sony" || ref.src === "fancode" ? "sports:all" : ref.src,
        providerContext,
        signal
      );
      const norm = normalizeTitle(ref.t);
      const match = list.find((c) => c.linkRef.id === ref.id) || list.find((c) => normalizeTitle(c.title) === norm);
      if (match && match.variants.length) {
        return { sourceLabel: match.sourceLabel, variants: match.variants };
      }
    } catch (e) {
    }
    return { sourceLabel: ref.g || "Live TV", variants: fallbackVariant };
  });
}
function resolveClearKeyDrm(variant, providerContext, signal) {
  return __async(this, null, function* () {
    if (!variant.licenseType && !variant.licenseKey) return void 0;
    const kind = (variant.licenseType || "").toLowerCase();
    if (!["clearkey", "org.w3.clearkey"].includes(kind)) {
      throw new Error("Live TV: unsupported DRM type");
    }
    const rawKey = (variant.licenseKey || "").trim();
    if (!rawKey) throw new Error("Live TV: missing ClearKey configuration");
    if (/^https?:\/\//i.test(rawKey)) {
      const payload = yield fetchJson(rawKey, providerContext, signal, variant.headers, 1e4);
      const jwkKeys = parseJwkClearKeys(payload);
      if (jwkKeys) return { type: "clearkey", clearKeys: jwkKeys };
      if (payload && typeof payload === "object") {
        const obj = payload;
        if (obj.clearKeys && typeof obj.clearKeys === "object") {
          const mapped = {};
          for (const [k, v] of Object.entries(obj.clearKeys)) {
            const nk2 = normalizeDrmHex(k);
            const nv2 = normalizeDrmHex(v);
            if (nk2 && nv2) mapped[nk2] = nv2;
          }
          if (Object.keys(mapped).length) return { type: "clearkey", clearKeys: mapped };
        }
        const nk = normalizeDrmHex(obj.keyId);
        const nv = normalizeDrmHex(obj.key);
        if (nk && nv) return { type: "clearkey", clearKeys: { [nk]: nv } };
      }
      throw new Error("Live TV: invalid ClearKey license response");
    }
    const inline = parseInlineClearKeys(rawKey);
    if (!inline) throw new Error("Live TV: invalid inline ClearKey configuration");
    return { type: "clearkey", clearKeys: inline };
  });
}
var FALLBACK_LOGO, DEFAULT_UA, URLS, LINK_PREFIX, memCache, CACHE_TTL_MS;
var init_sources = __esm({
  "providers/liveTv/sources.ts"() {
    "use strict";
    init_crypto();
    init_m3u();
    FALLBACK_LOGO = "https://cdn.jsdelivr.net/gh/Zenda-Cross/vega-providers@main/assets/liveTv.png";
    DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; rv:78.0) Gecko/20100101 Firefox/78.0";
    URLS = {
      clown: "https://sxcce.dpdns.org/playlist.m3u",
      playbox: "https://playlist-storage.pages.dev/PLAYLIST/playboxtv.m3u",
      dangal: "https://playlist-storage.pages.dev/PLAYLIST/DangalPlay.m3u",
      sunxt: "https://raw.githubusercontent.com/alexandermail371/cricfytv/refs/heads/main/sunxt.m3u",
      sony: "https://raw.githubusercontent.com/doctor-8trange/zyphora/refs/heads/main/data/sony.m3u",
      fancode: "https://raw.githubusercontent.com/Jitendra-unatti/fancode/refs/heads/main/data/fancode.m3u",
      tvgarden: (cc) => `https://raw.githubusercontent.com/famelack/famelack-data/refs/heads/main/tv/countries/${cc}.json`,
      iptvCat: (cat) => `https://iptv-org.github.io/iptv/categories/${cat}.m3u`,
      iptvCountry: (cc) => `https://iptv-org.github.io/iptv/countries/${cc}.m3u`,
      plutoBoot: "https://boot.pluto.tv/v4/start?appName=web&appVersion=9.22.0&deviceVersion=142.0.0&deviceModel=web&deviceMake=firefox&clientID=11111111-4444-4111-8111-111111111111&clientModelNumber=1.0.0"
    };
    LINK_PREFIX = "livetv://v1/";
    memCache = /* @__PURE__ */ new Map();
    CACHE_TTL_MS = 12e4;
  }
});

// providers/liveTv/posts.ts
var posts_exports = {};
__export(posts_exports, {
  getPosts: () => getPosts,
  getSearchPosts: () => getSearchPosts
});
function toPost(entry, showSourceInTag) {
  const country = entry.linkRef.src.startsWith("tvgarden:") ? entry.linkRef.src.slice(9) : void 0;
  return {
    title: entry.title,
    image: channelImage(entry.logo, "card", country),
    link: encodeLinkRef(entry.linkRef),
    tag: showSourceInTag ? `LIVE \xB7 ${entry.sourceLabel}` : "LIVE",
    aspectRatio: 4 / 3
  };
}
function getPosts(_0) {
  return __async(this, arguments, function* ({
    filter,
    page = 1,
    providerContext,
    signal
  }) {
    const list = yield fetchChannelsForFilter(
      filter || "sports:all",
      providerContext,
      signal
    );
    const offset = (Math.max(1, page) - 1) * PAGE_SIZE;
    return list.slice(offset, offset + PAGE_SIZE).map((item) => toPost(item, filter === "sports:all"));
  });
}
function getSearchPosts(_0) {
  return __async(this, arguments, function* ({
    searchQuery,
    page = 1,
    providerContext,
    signal
  }) {
    const list = yield searchAllSources(searchQuery || "", providerContext, signal);
    const offset = (Math.max(1, page) - 1) * PAGE_SIZE;
    return list.slice(offset, offset + PAGE_SIZE).map((item) => toPost(item, true));
  });
}
var PAGE_SIZE;
var init_posts = __esm({
  "providers/liveTv/posts.ts"() {
    "use strict";
    init_sources();
    PAGE_SIZE = 40;
  }
});

// providers/liveTv/meta.ts
var meta_exports = {};
__export(meta_exports, {
  getMeta: () => getMeta
});
function getMeta(_0) {
  return __async(this, arguments, function* ({
    link
  }) {
    const ref = decodeLinkRef(link);
    const country = ref.src.startsWith("tvgarden:") ? ref.src.slice(9) : void 0;
    const tags = ["Live TV"];
    if (ref.g && !tags.includes(ref.g)) tags.push(ref.g);
    return {
      title: ref.t,
      image: channelImage(ref.i, "backdrop", country),
      poster: channelImage(ref.i, "poster", country),
      synopsis: `Watch ${ref.t} live.`,
      imdbId: "",
      type: "movie",
      quickDownload: false,
      tags,
      linkList: [
        {
          title: "Live TV",
          quickDownload: false,
          directLinks: [
            {
              title: "Watch Live",
              link,
              type: "movie",
              quickDownload: false
            }
          ]
        }
      ]
    };
  });
}
var init_meta = __esm({
  "providers/liveTv/meta.ts"() {
    "use strict";
    init_sources();
  }
});

// providers/liveTv/stream.ts
var stream_exports = {};
__export(stream_exports, {
  getStream: () => getStream
});
function detectType(variant, drm) {
  if (variant.manifestType === "mpd" || /\.mpd(?:[?/#]|$)/i.test(variant.url)) return "mpd";
  if (variant.manifestType === "hls" || /\.m3u8(?:[?/#]|$)/i.test(variant.url)) return "m3u8";
  if (variant.manifestType === "mp4" || /\.mp4(?:[?/#]|$)/i.test(variant.url)) return "mp4";
  return drm ? "mpd" : "m3u8";
}
function rankStream(stream, isDownload) {
  const secure = /^https:/i.test(stream.link) ? 0 : 2;
  if (isDownload) {
    const file = stream.type === "mp4" || stream.type === "mkv" ? 0 : 1;
    return file * 10 + secure;
  }
  const kind = stream.type === "m3u8" ? 0 : stream.type === "mpd" ? 1 : 2;
  return kind * 10 + secure;
}
function probeManifest(url, headers, providerContext, signal) {
  return __async(this, null, function* () {
    var _a;
    try {
      const res = yield providerContext.axios.get(url, {
        signal,
        timeout: 5e3,
        responseType: "text",
        headers: __spreadProps(__spreadValues({}, headers), {
          Range: "bytes=0-2048"
        })
      });
      const status = typeof (res == null ? void 0 : res.status) === "number" ? res.status : 200;
      if (status >= 400 && status !== 429) {
        return { ok: false, status };
      }
      return { ok: true, status };
    } catch (err) {
      const status = err && typeof err === "object" && "response" in err ? (_a = err.response) == null ? void 0 : _a.status : void 0;
      if (typeof status === "number" && status >= 400 && status !== 429) {
        return { ok: false, status };
      }
      return { ok: true };
    }
  });
}
function getStream(_0) {
  return __async(this, arguments, function* ({
    link,
    providerContext,
    signal,
    isDownload
  }) {
    var _a;
    const ref = decodeLinkRef(link);
    const { sourceLabel, variants } = yield resolveSourceVariants(ref, providerContext, signal);
    if (!variants.length) {
      throw new Error("Live TV: no playable source found for this channel");
    }
    const download = Boolean(isDownload);
    const candidates = [];
    const seen = /* @__PURE__ */ new Set();
    let drmFailed = false;
    let skippedForDownload = false;
    for (const variant of variants) {
      let drm;
      try {
        drm = yield resolveClearKeyDrm(variant, providerContext, signal);
      } catch (e) {
        drmFailed = true;
        continue;
      }
      if (download && drm) {
        skippedForDownload = true;
        continue;
      }
      const type = detectType(variant, drm);
      const fingerprint = JSON.stringify([
        variant.url,
        Object.entries(variant.headers || {}).sort(),
        drm || null
      ]);
      if (seen.has(fingerprint)) continue;
      seen.add(fingerprint);
      const serverLabel = drm ? `${sourceLabel} \u2022 ${type.toUpperCase()} (ClearKey)` : `${sourceLabel} \u2022 ${type.toUpperCase()}`;
      candidates.push(__spreadValues(__spreadValues({
        server: serverLabel,
        link: variant.url,
        type,
        tag: "LIVE"
      }, Object.keys(variant.headers || {}).length ? { headers: variant.headers } : {}), drm ? { drm } : {}));
    }
    if (!candidates.length) {
      if (download && skippedForDownload) return [];
      if (drmFailed) throw new Error("Live TV: failed to resolve DRM keys for this channel");
      throw new Error("Live TV: no playable source found for this channel");
    }
    let streams = candidates;
    let failedStatus;
    if (candidates.length > 1 || ref.src === "playbox" || ref.src === "sunxt") {
      const probed = yield Promise.all(
        candidates.map((s) => __async(null, null, function* () {
          return {
            stream: s,
            probe: yield probeManifest(s.link, s.headers || {}, providerContext, signal)
          };
        }))
      );
      const working = probed.filter((p) => p.probe.ok).map((p) => p.stream);
      if (working.length) {
        streams = working;
      } else {
        failedStatus = (_a = probed.find((p) => p.probe.status)) == null ? void 0 : _a.probe.status;
        if (failedStatus === 403 || failedStatus === 451) {
          throw new Error(`This channel is temporarily unavailable or region-restricted (HTTP ${failedStatus}).`);
        }
        if (failedStatus) {
          throw new Error(`Live TV: stream returned HTTP ${failedStatus}`);
        }
      }
    }
    return streams.map((stream, index) => ({ stream, index })).sort((a, b) => rankStream(a.stream, download) - rankStream(b.stream, download) || a.index - b.index).map((entry) => entry.stream);
  });
}
var init_stream = __esm({
  "providers/liveTv/stream.ts"() {
    "use strict";
    init_sources();
  }
});

// providers/liveTv/episodes.ts
var episodes_exports = {};
__export(episodes_exports, {
  getEpisodes: () => getEpisodes
});
function getEpisodes() {
  return __async(this, null, function* () {
    return [];
  });
}
var init_episodes = __esm({
  "providers/liveTv/episodes.ts"() {
    "use strict";
  }
});

// providers/liveTv/liveTv.entry.js
Object.assign(exports, (init_catalog(), __toCommonJS(catalog_exports)));
Object.assign(exports, (init_posts(), __toCommonJS(posts_exports)));
Object.assign(exports, (init_meta(), __toCommonJS(meta_exports)));
Object.assign(exports, (init_stream(), __toCommonJS(stream_exports)));
Object.assign(exports, (init_episodes(), __toCommonJS(episodes_exports)));
