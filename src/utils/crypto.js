//
// Base64 helpers
//
export function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

//
// RSA KEY GENERATION
//
export async function generateKeyPair() {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256"
    },
    true,
    ["encrypt", "decrypt"]
  );

  const publicKeySpki = await crypto.subtle.exportKey("spki", keyPair.publicKey);
  const privateKeyPkcs8 = await crypto.subtle.exportKey("pkcs8", keyPair.privateKey);

  const publicKeyBase64 = arrayBufferToBase64(publicKeySpki);
  const privateKeyBase64 = arrayBufferToBase64(privateKeyPkcs8);

  return {
    publicKey: publicKeyBase64,
    privateKey: privateKeyBase64
  };
}

//
// ENCRYPT MESSAGE (returns Base64)
//
export async function encryptMessage(message, publicKeyBase64) {
  const publicKeyBuffer = base64ToArrayBuffer(publicKeyBase64);

  const publicKey = await crypto.subtle.importKey(
    "spki",
    publicKeyBuffer,
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["encrypt"]
  );

  const encoded = new TextEncoder().encode(message);

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    publicKey,
    encoded
  );

  return arrayBufferToBase64(encryptedBuffer); // return Base64 string
}

//
// DECRYPT MESSAGE (expects Base64 encrypted)
//
export async function decryptMessage(encryptedBase64, privateKeyBase64) {
  const privateKeyBuffer = base64ToArrayBuffer(privateKeyBase64);

  const privateKey = await crypto.subtle.importKey(
    "pkcs8",
    privateKeyBuffer,
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["decrypt"]
  );

  const encryptedBuffer = base64ToArrayBuffer(encryptedBase64);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: "RSA-OAEP" },
    privateKey,
    encryptedBuffer
  );

  return new TextDecoder().decode(decryptedBuffer);
}

//
// STORAGE HELPERS
//
export function savePrivateKeyToStorage(privateKeyBase64) {
  localStorage.setItem("secureMessenger_privateKey", privateKeyBase64);
}
export function getPrivateKeyFromStorage() {
  return localStorage.getItem("secureMessenger_privateKey");
}

export function savePublicKeyToStorage(publicKeyBase64) {
  localStorage.setItem("secureMessenger_publicKey", publicKeyBase64);
}
export function getPublicKeyFromStorage() {
  return localStorage.getItem("secureMessenger_publicKey");
}

export function saveUsername(username) {
  localStorage.setItem("secureMessenger_username", username);
}
export function getStoredUsername() {
  return localStorage.getItem("secureMessenger_username");
}
