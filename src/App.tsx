import { useState } from 'react';
import styles from './App.module.css';

function App() {
  const [message, setMessage] = useState('');
  const [encrypted, setEncrypted] = useState('');
  const [showOutput, setShowOutput] = useState(false);

  const handleEncrypt = () => {
    if (message.trim()) {
      const reversed = message.split('').reverse().join('');
      setEncrypted(reversed);
      setShowOutput(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
    if (!e.target.value.trim()) {
      setShowOutput(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <header className={styles.header}>
          <h1 className={styles.title}>Secure Messenger Prototype</h1>
          <p className={styles.subtitle}>A minimalist demo UI</p>
        </header>

        <div className={styles.card}>
          <div className={styles.inputGroup}>
            <input
              type="text"
              className={styles.input}
              placeholder="Type a message"
              value={message}
              onChange={handleInputChange}
            />
          </div>

          <button className={styles.button} onClick={handleEncrypt}>
            Preview Encryption
          </button>

          {showOutput && (
            <div className={styles.output}>
              <p className={styles.outputLabel}>Encrypted Output</p>
              <p className={styles.outputText}>{encrypted}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
