import { realtimeUrl } from "./realtime-config.js";

const encoder = new TextEncoder();
const signingAlgorithm = { name: "ECDSA", hash: "SHA-256" };
const keyAlgorithm = { name: "ECDSA", namedCurve: "P-256" };
export const projectionId = /^[A-Za-z0-9_-]{87}$/;

export function encodeBytes(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function decodeBytes(text) {
  return Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (char) => char.charCodeAt(0));
}

export async function getRoomKeys(storageKey, vault) {
  const current = await vault.get(storageKey) ?? localStorage.getItem(storageKey);
  if (current) {
    const { id, privateKey } = JSON.parse(current);
    if (localStorage.getItem(storageKey) !== null) await vault.set(storageKey, current);
    return { id, signer: await crypto.subtle.importKey("jwk", privateKey, keyAlgorithm, false, ["sign"]) };
  }
  const keys = await crypto.subtle.generateKey(keyAlgorithm, true, ["sign", "verify"]);
  const id = encodeBytes(new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey)));
  const privateKey = await crypto.subtle.exportKey("jwk", keys.privateKey);
  await vault.set(storageKey, JSON.stringify({ id, privateKey }));
  return { id, signer: keys.privateKey };
}

export function openVerifier(id) {
  return crypto.subtle.importKey("raw", decodeBytes(id), keyAlgorithm, false, ["verify"]);
}

export async function signSnapshot(signer, body) {
  const signature = await crypto.subtle.sign(signingAlgorithm, signer, encoder.encode(body));
  return { body, signature: encodeBytes(new Uint8Array(signature)) };
}

export function verifySnapshot(verifier, envelope) {
  if (typeof envelope?.body !== "string" || envelope.body.length > 200000 ||
      !/^[A-Za-z0-9_-]{86}$/.test(envelope.signature ?? "")) return false;
  return crypto.subtle.verify(signingAlgorithm, verifier, decodeBytes(envelope.signature), encoder.encode(envelope.body));
}

export async function joinProjectionRoom(id, { onReady, onStatus, onMessage }) {
  const digest = await crypto.subtle.digest("SHA-256", decodeBytes(id));
  const topic = "realtime:longhubang-v1:" + encodeBytes(new Uint8Array(digest));
  let socket;
  let joined = false;
  let retry = 750;
  let heartbeat;
  let connectionTimer;
  let retryTimer;
  let ref = 0;
  let joinRef;
  let pendingHeartbeat;

  function connect() {
    onStatus(false);
    const connection = new WebSocket(realtimeUrl);
    socket = connection;
    connectionTimer = setTimeout(() => connection.close(), 9000);
    connection.addEventListener("open", () => {
      joinRef = String(++ref);
      sendFrame(joinRef, joinRef, topic, "phx_join", {
        config: {
          broadcast: { ack: false, self: false }, private: false,
          presence: { enabled: false }, postgres_changes: [],
        },
      });
    });
    connection.addEventListener("message", ({ data }) => {
      if (socket !== connection || typeof data !== "string") return;
      let frame;
      try { frame = JSON.parse(data); } catch { return; }
      if (!Array.isArray(frame) || frame.length !== 5) return;
      const [, replyRef, target, event, payload] = frame;
      if (target === "phoenix" && replyRef === pendingHeartbeat) pendingHeartbeat = null;
      if (target !== topic) return;
      if (event === "phx_reply" && replyRef === joinRef) {
        if (payload?.status !== "ok") {
          connection.close();
          return;
        }
        clearTimeout(connectionTimer);
        joined = true;
        retry = 750;
        onStatus(true);
        onReady();
        heartbeat = setInterval(() => {
          if (pendingHeartbeat) connection.close();
          else {
            pendingHeartbeat = String(++ref);
            sendFrame(null, pendingHeartbeat, "phoenix", "heartbeat", {});
          }
        }, 20000);
      } else if (event === "broadcast" && joined) {
        onMessage(payload?.event, payload?.payload);
      } else if (event === "phx_close" || event === "phx_error") {
        connection.close();
      }
    });
    connection.addEventListener("error", () => connection.close());
    connection.addEventListener("close", () => {
      if (socket !== connection) return;
      clearTimeout(connectionTimer);
      clearInterval(heartbeat);
      pendingHeartbeat = null;
      joined = false;
      onStatus(false);
      retryTimer = setTimeout(connect, retry);
      retry = Math.min(retry * 2, 12000);
    });
  }

  function sendFrame(join, sequence, destination, event, payload) {
    if (socket?.readyState !== WebSocket.OPEN) return false;
    socket.send(JSON.stringify([join, sequence, destination, event, payload]));
    return true;
  }

  window.addEventListener("online", () => {
    if (joined || (socket && socket.readyState < WebSocket.CLOSING)) return;
    clearTimeout(retryTimer);
    retry = 750;
    connect();
  });
  setTimeout(connect, 0);
  return {
    send(event, payload) {
      return joined && sendFrame(joinRef, String(++ref), topic, "broadcast", { type: "broadcast", event, payload });
    },
  };
}
