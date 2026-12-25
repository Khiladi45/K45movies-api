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
function hexToBytes(hex) {
  const out = new Uint8Array(hex.length >> 1);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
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

// providers/liveM3u.ts
function requestPlaylist(source2, ctx, signal, depth = 0) {
  return __async(this, null, function* () {
    var _a, _b, _c;
    if (depth > 2) throw new Error("Too many playlist redirects from " + source2);
    const response = yield ctx.axios.get(source2, {
      signal,
      timeout: 15e3,
      maxRedirects: 5,
      responseType: "text",
      headers: __spreadValues(__spreadValues({}, DEFAULT_HEADERS), ctx.commonHeaders || {}),
      validateStatus: (status) => status >= 200 && status < 400
    });
    const body = typeof response.data === "string" ? response.data : String(response.data || "");
    const contentType = String(((_a = response.headers) == null ? void 0 : _a["content-type"]) || ((_b = response.headers) == null ? void 0 : _b["Content-Type"]) || "");
    if (isHtml(body, contentType)) throw new Error("HTML/anti-bot response from " + source2);
    const decoded = decryptPlaylistPayload(body);
    if (isM3u(decoded)) return decoded;
    const redirected = (_c = body.trim().match(/^https?:\/\/\S+$/i)) == null ? void 0 : _c[0];
    if (redirected && redirected !== source2) {
      return requestPlaylist(redirected, ctx, signal, depth + 1);
    }
    throw new Error("Response is not a playable M3U playlist from " + source2);
  });
}
function toEncodedChannel(item) {
  return __spreadValues(__spreadValues(__spreadValues(__spreadValues({
    title: item.title || "Live Channel",
    link: item.url,
    image: item.logo || "",
    group: item.group || "Live TV"
  }, Object.keys(item.headers || {}).length ? { headers: item.headers } : {}), item.manifestType ? { manifestType: item.manifestType } : {}), item.licenseType ? { licenseType: item.licenseType } : {}), item.licenseKey ? { licenseKey: item.licenseKey } : {});
}
function load(source2, ctx, signal) {
  return __async(this, null, function* () {
    const cacheKey = `${source2.name}:${source2.url}`;
    const cached = sourceCache.get(cacheKey);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
      return cached.items;
    }
    const candidates = [...new Set([source2.url, ...source2.fallback || []].filter(Boolean))];
    for (const candidate of candidates) {
      try {
        const playlist = yield requestPlaylist(candidate, ctx, signal);
        const parsed = parseM3U(playlist);
        if (parsed.length) {
          const items = parsed.map(toEncodedChannel);
          sourceCache.set(cacheKey, { at: Date.now(), items });
          return items;
        }
        console.warn("[" + source2.name + "] playlist parsed but contained no channels: " + candidate);
      } catch (error) {
        console.warn("[" + source2.name + "] playlist candidate failed: " + candidate, (error == null ? void 0 : error.message) || error);
      }
    }
    console.error("[" + source2.name + "] all playlist candidates failed");
    return [];
  });
}
function makeCatalog(_source) {
  return [{ title: "Live Channels", filter: "live" }];
}
function makePosts(source2) {
  return (_0) => __async(null, [_0], function* ({
    signal,
    providerContext
  }) {
    return (yield load(source2, providerContext, signal)).slice(0, 500).map(toPost);
  });
}
function makeSearch(source2) {
  return (_0) => __async(null, [_0], function* ({
    searchQuery,
    signal,
    providerContext
  }) {
    const query = searchQuery.trim().toLowerCase();
    return (yield load(source2, providerContext, signal)).filter((item) => !query || item.title.toLowerCase().includes(query) || (item.group || "").toLowerCase().includes(query)).slice(0, 100).map(toPost);
  });
}
function getMeta(_0) {
  return __async(this, arguments, function* ({ link }) {
    let item;
    try {
      item = JSON.parse(link);
    } catch (e) {
      item = { title: "Live Channel", link };
    }
    return {
      title: item.title || "Live Channel",
      image: item.image || "",
      synopsis: "Live channel",
      imdbId: "",
      type: "live",
      linkList: [
        {
          title: "Live",
          directLinks: [
            {
              title: "Watch",
              link: JSON.stringify(item),
              type: "movie"
            }
          ]
        }
      ]
    };
  });
}
function getStream(_0) {
  return __async(this, arguments, function* ({
    link,
    providerContext
  }) {
    try {
      let item;
      try {
        item = JSON.parse(link);
      } catch (e) {
        item = { title: "Live", link };
      }
      if (!item.link || !/^https?:\/\//i.test(item.link)) {
        console.warn("[liveM3u] invalid stream URL");
        return [];
      }
      const type = item.manifestType === "mpd" || /\.mpd(?:$|[?#])/i.test(item.link) ? "mpd" : item.manifestType === "mp4" || /\.mp4(?:$|[?#])/i.test(item.link) ? "mp4" : "m3u8";
      const headers = __spreadValues(__spreadValues({}, providerContext.commonHeaders || {}), item.headers || {});
      return [
        __spreadValues({
          server: item.title || "Live",
          link: item.link,
          type,
          tag: "LIVE"
        }, Object.keys(headers).length ? { headers } : {})
      ];
    } catch (error) {
      console.warn("[liveM3u] stream resolution failed:", (error == null ? void 0 : error.message) || error);
      return [];
    }
  });
}
function getEpisodes() {
  return __async(this, null, function* () {
    return [];
  });
}
var DEFAULT_HEADERS, CACHE_TTL_MS, sourceCache, isHtml, isM3u, toPost;
var init_liveM3u = __esm({
  "providers/liveM3u.ts"() {
    "use strict";
    init_crypto();
    init_m3u();
    DEFAULT_HEADERS = {
      Accept: "application/x-mpegURL, audio/mpegurl, text/plain, */*",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
    };
    CACHE_TTL_MS = 12e4;
    sourceCache = /* @__PURE__ */ new Map();
    isHtml = (body, contentType) => /text\/html/i.test(contentType || "") || /^\s*(?:<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>])/i.test(body);
    isM3u = (body) => {
      const trimmed = body.replace(/^\uFEFF/, "").trimStart();
      return /^#(?:EXTM3U|EXTINF|DATE|KODIPROP|EXTVLCOPT|EXTHTTP)\b/i.test(trimmed);
    };
    toPost = (item) => ({
      title: item.title,
      image: item.image || "",
      tag: item.group || "Live TV",
      aspectRatio: 16 / 9,
      isLive: true,
      link: JSON.stringify(item)
    });
  }
});

// providers/Sportzx/catalog.ts
var catalog_exports = {};
__export(catalog_exports, {
  catalog: () => catalog,
  genres: () => genres
});
var catalog, genres;
var init_catalog = __esm({
  "providers/Sportzx/catalog.ts"() {
    "use strict";
    init_liveM3u();
    catalog = makeCatalog({
      name: "SportzX",
      url: "https://rc.sxcce.dpdns.org/url/sportzx",
      fallback: [
        "https://playlist-storage.pages.dev/PLAYLIST/freelivesports.m3u",
        "https://iptv-org.github.io/iptv/categories/sports.m3u",
        "https://raw.githubusercontent.com/doctor-8trange/zyphora/refs/heads/main/data/sony.m3u",
        "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8"
      ]
    });
    genres = [];
  }
});

// providers/Sportzx/posts.ts
var posts_exports = {};
__export(posts_exports, {
  getPosts: () => getPosts,
  getSearchPosts: () => getSearchPosts
});
var source, getPosts, getSearchPosts;
var init_posts = __esm({
  "providers/Sportzx/posts.ts"() {
    "use strict";
    init_liveM3u();
    source = {
      name: "SportzX",
      url: "https://rc.sxcce.dpdns.org/url/sportzx",
      fallback: [
        "https://playlist-storage.pages.dev/PLAYLIST/freelivesports.m3u",
        "https://iptv-org.github.io/iptv/categories/sports.m3u",
        "https://raw.githubusercontent.com/doctor-8trange/zyphora/refs/heads/main/data/sony.m3u",
        "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8"
      ]
    };
    getPosts = makePosts(source);
    getSearchPosts = makeSearch(source);
  }
});

// providers/Sportzx/meta.ts
var meta_exports = {};
__export(meta_exports, {
  getMeta: () => getMeta
});
var init_meta = __esm({
  "providers/Sportzx/meta.ts"() {
    "use strict";
    init_liveM3u();
  }
});

// providers/Sportzx/stream.ts
var stream_exports = {};
__export(stream_exports, {
  getStream: () => getStream
});
var init_stream = __esm({
  "providers/Sportzx/stream.ts"() {
    "use strict";
    init_liveM3u();
  }
});

// providers/Sportzx/episodes.ts
var episodes_exports = {};
__export(episodes_exports, {
  getEpisodes: () => getEpisodes
});
var init_episodes = __esm({
  "providers/Sportzx/episodes.ts"() {
    "use strict";
    init_liveM3u();
  }
});

// providers/Sportzx/Sportzx.entry.js
Object.assign(exports, (init_catalog(), __toCommonJS(catalog_exports)));
Object.assign(exports, (init_posts(), __toCommonJS(posts_exports)));
Object.assign(exports, (init_meta(), __toCommonJS(meta_exports)));
Object.assign(exports, (init_stream(), __toCommonJS(stream_exports)));
Object.assign(exports, (init_episodes(), __toCommonJS(episodes_exports)));
