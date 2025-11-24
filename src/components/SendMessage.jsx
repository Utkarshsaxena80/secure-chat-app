import { useState } from 'react';
import styles from './SendMessage.module.css';
import { encryptMessage, getPublicKeyFromStorage } from '../utils/crypto';
import { uploadToIPFS } from '../utils/ipfs';
import { keccak256, toUtf8Bytes } from 'ethers';

function SendMessage({ contract, selectedUser, isLoading }) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) {
      alert('Please enter a message');
      return;
    }

    if (!selectedUser) {
      alert('Please select a user');
      return;
    }

    if (!contract) {
      alert('Please connect your wallet');
      return;
    }

    try {
      setIsSending(true);

      const recipientPublicKey = await contract.pubKeys(selectedUser.address);
      if (!recipientPublicKey) {
        alert('Recipient has not registered yet');
        return;
      }

      const encryptedBase64 = await encryptMessage(message, recipientPublicKey);

      const cid = await uploadToIPFS(encryptedBase64);

      const messageHash = keccak256(toUtf8Bytes(encryptedBase64));

      const tx = await contract.sendMessage(selectedUser.address, cid, messageHash);
      await tx.wait();

      setMessage('');
      alert('Message sent successfully!');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message: ' + error.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>
        {selectedUser ? `Message to ${selectedUser.username}` : 'Select a user'}
      </h2>
      {selectedUser && (
        <div className={styles.recipient}>
          <div className={styles.label}>Recipient Address</div>
          <div className={styles.address}>{selectedUser.address}</div>
        </div>
      )}

      <textarea
        className={styles.textarea}
        placeholder="Type your message..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        disabled={!selectedUser || isSending || isLoading}
        rows="6"
      />

      <button
        className={styles.button}
        onClick={handleSend}
        disabled={!selectedUser || !message.trim() || isSending || isLoading}
      >
        {isSending || isLoading ? 'Sending...' : 'Send Encrypted Message'}
      </button>

      <div className={styles.info}>
        <h3 className={styles.infoTitle}>How it works:</h3>
        <ol className={styles.infoList}>
          <li>Your message is encrypted using the recipient's RSA public key</li>
          <li>Encrypted data is uploaded to IPFS via Web3.Storage</li>
          <li>IPFS CID and message hash are stored on the blockchain</li>
          <li>Recipient can decrypt using their private key</li>
        </ol>
      </div>
    </div>
  );
}

export default SendMessage;
