import { useState } from 'react';
import styles from './Register.module.css';
import { generateKeyPair, savePrivateKeyToStorage, savePublicKeyToStorage, saveUsername } from '../utils/crypto';

function Register({ contract, onRegistered, isLoading }) {
  const [username, setUsername] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleRegister = async () => {
    if (!username.trim()) {
      alert('Please enter a username');
      return;
    }

    if (!contract) {
      alert('Please connect your wallet first');
      return;
    }

    try {
      setIsGenerating(true);

      const { publicKey, privateKey } = await generateKeyPair();

      const tx = await contract.register(username, publicKey);
      await tx.wait();

      saveUsername(username);
      savePublicKeyToStorage(publicKey);
      savePrivateKeyToStorage(privateKey);

      setUsername('');
      onRegistered();
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration failed: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Register</h2>
      <p className={styles.description}>Create your account and generate encryption keys</p>

      <input
        type="text"
        className={styles.input}
        placeholder="Enter username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        disabled={isGenerating || isLoading}
      />

      <button
        className={styles.button}
        onClick={handleRegister}
        disabled={isGenerating || isLoading || !username.trim()}
      >
        {isGenerating || isLoading ? 'Registering...' : 'Register & Generate Keys'}
      </button>

      <p className={styles.info}>
        Your private key will be stored securely in your browser's local storage.
      </p>
    </div>
  );
}

export default Register;
