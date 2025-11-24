import { useEffect, useState } from "react";
import styles from "./Inbox.module.css";
import { decryptMessage, getPrivateKeyFromStorage } from "../utils/crypto";

function Inbox({ contract, currentAddress }) {
  const [messages, setMessages] = useState([]);
  const [decryptedMessages, setDecryptedMessages] = useState({});
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  useEffect(() => {
    if (!contract || !currentAddress) return;

    const fetchMessages = async () => {
      try {
        setIsLoadingMessages(true);

        const count = Number(await contract.messageCount());
        const inbox = [];

        // CONTRACT STARTS IDs FROM 1
        for (let id = 1; id <= count; id++) {
          const m = await contract.messages(id);

          if (m.receiver.toLowerCase() === currentAddress.toLowerCase()) {
            inbox.push({
              id,
              sender: m.sender,
              receiver: m.receiver,
              ipfsCID: m.ipfsCID,
              messageHash: m.messageHash,
              timestamp: Number(m.timestamp)
            });
          }
        }

        setMessages(inbox);
      } catch (err) {
        console.error("Error fetching inbox:", err);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 15000);
    return () => clearInterval(interval);
  }, [contract, currentAddress]);

  const handleDecrypt = async (id) => {
    try {
      const msg = messages.find((m) => m.id === id);
      if (!msg) return;

      const privateKey = getPrivateKeyFromStorage();
      if (!privateKey) {
        alert("Private key missing. Please register again.");
        return;
      }

      // Fetch Base64-encoded encrypted message from IPFS
const res = await fetch(`https://gateway.pinata.cloud/ipfs/${msg.ipfsCID}`);

      const encryptedBase64 = await res.text(); // expecting Base64, NOT binary
      console.log("IPFS RESPONSE RAW:", encryptedBase64);


      const plaintext = await decryptMessage(encryptedBase64, privateKey);

      setDecryptedMessages((prev) => ({
        ...prev,
        [id]: plaintext
      }));
    } catch (err) {
      console.error("Decrypt error:", err);
      alert("Failed to decrypt: " + err.message);
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Inbox</h2>

      {isLoadingMessages && messages.length === 0 ? (
        <p className={styles.loading}>Loading messages...</p>
      ) : messages.length === 0 ? (
        <p className={styles.empty}>No messages yet.</p>
      ) : (
        <div className={styles.messageList}>
          {messages.map((msg) => (
            <div key={msg.id} className={styles.messageCard}>
              <div className={styles.messageHeader}>
                <span className={styles.sender}>
                  From: {msg.sender.slice(0, 10)}...
                </span>
                <span className={styles.time}>
                  {new Date(msg.timestamp * 1000).toLocaleString()}
                </span>
              </div>

              <div className={styles.cid}>
                CID: {msg.ipfsCID}
              </div>

              {decryptedMessages[msg.id] ? (
                <div className={styles.decryptedBox}>
                  <strong>Decrypted:</strong>
                  <p>{decryptedMessages[msg.id]}</p>
                </div>
              ) : (
                <button
                  className={styles.decryptButton}
                  onClick={() => handleDecrypt(msg.id)}
                >
                  Decrypt Message
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Inbox;
