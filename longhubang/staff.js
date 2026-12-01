import { decodeBytes, encodeBytes } from "./realtime.js";

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const staffCheck = "longhubang-staff-v1";
export const staffProfileKey = "longhubang:website:v1:staff";
const sessionKey = staffProfileKey + ":session";

export async function deriveStaffKey(password, salt) {
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: decodeBytes(salt), iterations: 240000 },
    material, { name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"],
  );
}

export async function seal(key, context, plaintext) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(context) }, key, encoder.encode(plaintext),
  );
  return encodeBytes(iv) + "." + encodeBytes(new Uint8Array(encrypted));
}

async function unseal(key, context, encrypted) {
  const [iv, content] = encrypted.split(".");
  const raw = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decodeBytes(iv), additionalData: encoder.encode(context) }, key, decodeBytes(content),
  );
  return decoder.decode(raw);
}

export async function prepareStaffProfile(password) {
  const salt = encodeBytes(crypto.getRandomValues(new Uint8Array(16)));
  const key = await deriveStaffKey(password, salt);
  return { profile: { version: 1, salt, check: await seal(key, staffCheck, staffCheck) }, key };
}

export function readStaffProfile() {
  return JSON.parse(localStorage.getItem(staffProfileKey));
}

async function matchesProfile(key, profile) {
  try { return await unseal(key, staffCheck, profile.check) === staffCheck; }
  catch { return false; }
}

export async function unlockStaff(password, profile) {
  if (!profile) {
    const prepared = await prepareStaffProfile(password);
    const existing = readStaffProfile();
    if (existing) return unlockStaff(password, existing);
    localStorage.setItem(staffProfileKey, JSON.stringify(prepared.profile));
    return prepared.key;
  }
  const key = await deriveStaffKey(password, profile.salt);
  return await matchesProfile(key, profile) ? key : null;
}

export async function rememberStaff(key) {
  const raw = new Uint8Array(await crypto.subtle.exportKey("raw", key));
  sessionStorage.setItem(sessionKey, encodeBytes(raw));
}

export async function restoreStaff(profile) {
  try {
    const raw = sessionStorage.getItem(sessionKey);
    if (!profile || !raw) return null;
    const key = await crypto.subtle.importKey("raw", decodeBytes(raw), "AES-GCM", true, ["encrypt", "decrypt"]);
    return await matchesProfile(key, profile) ? key : null;
  } catch {
    return null;
  }
}

export function lockStaff() {
  sessionStorage.removeItem(sessionKey);
}

export function staffVault(key) {
  const sealedName = (name) => name + ":encrypted";
  return {
    async get(name) {
      const current = localStorage.getItem(sealedName(name));
      return current === null ? null : unseal(key, name, current);
    },
    async set(name, value) {
      const encrypted = await seal(key, name, value);
      localStorage.setItem(sealedName(name), encrypted);
      localStorage.removeItem(name);
    },
  };
}

export function readTransferCapsule(token) {
  try {
    if (!token || token.length > 450000) return null;
    const item = JSON.parse(decoder.decode(decodeBytes(token)));
    return item.version === 1 && item.profile?.version === 1 &&
      /^[A-Za-z0-9_-]{22}$/.test(item.profile.salt) &&
      /^[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]+$/.test(item.profile.check) &&
      /^[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]+$/.test(item.backup)
      ? item : null;
  } catch { return null; }
}
