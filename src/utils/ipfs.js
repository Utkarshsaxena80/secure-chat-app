export async function uploadToIPFS(encryptedBase64) {
  const pinataJwt = import.meta.env.VITE_PINATA_JWT;

  const file = new File([encryptedBase64], "encrypted.txt", { type: "text/plain" });

  const fd = new FormData();
  fd.append("file", file);

  const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: { Authorization: `Bearer ${pinataJwt}` },
    body: fd
  });

  const raw = await res.text();

  console.log("🔥 RAW PINATA RESPONSE:", raw); // <-- SEND THIS TO ME EXACTLY

  if (!res.ok) throw new Error("Pinata upload failed: " + raw);

  const data = JSON.parse(raw);
  return data.IpfsHash;
}
