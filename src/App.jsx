import { useEffect, useState } from 'react';
import { BrowserProvider, Contract } from 'ethers';
import styles from './App.module.css';
import Register from './components/Register';
import UserList from './components/UserList';
import SendMessage from './components/SendMessage';
import Inbox from './components/Inbox';
import ABI from './abi/SecureMessenger.json';
import { getStoredUsername, getPublicKeyFromStorage } from './utils/crypto';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('inbox');

  useEffect(() => {
    const checkWalletConnection = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts',
          });

          if (accounts.length > 0) {
            connectWallet(accounts[0]);
          }
        } catch (error) {
          console.error('Error checking wallet:', error);
        }
      }
    };

    checkWalletConnection();

    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          connectWallet(accounts[0]);
        } else {
          setAccount(null);
          setContract(null);
        }
      });
    }
  }, []);

  const connectWallet = async (address) => {
    try {
      setIsLoading(true);
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      if (!CONTRACT_ADDRESS) {
        throw new Error('CONTRACT_ADDRESS environment variable is required');
      }

      const contractInstance = new Contract(CONTRACT_ADDRESS, ABI, signer);
      setContract(contractInstance);
      setAccount(address);

      const storedUsername = getStoredUsername();
      const publicKey = getPublicKeyFromStorage();
      if (storedUsername && publicKey) {
        setIsRegistered(true);
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      alert('Failed to connect wallet: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectWallet = async () => {
    try {
      setIsLoading(true);
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        });
        connectWallet(accounts[0]);
      } else {
        alert('Please install MetaMask');
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
      alert('Failed to connect wallet: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = () => {
    setAccount(null);
    setContract(null);
    setIsRegistered(false);
    setSelectedUser(null);
  };

  const handleRegistered = () => {
    setIsRegistered(true);
    setActiveTab('inbox');
  };

  return (
    <div className={styles.app}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.logo}>Secure Messenger</h1>
          <div className={styles.walletStatus}>
            {account ? (
              <div className={styles.connected}>
                <span className={styles.address}>{account.substring(0, 12)}...</span>
                <button className={styles.disconnectBtn} onClick={handleDisconnect}>
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                className={styles.connectBtn}
                onClick={handleConnectWallet}
                disabled={isLoading}
              >
                {isLoading ? 'Connecting...' : 'Connect Wallet'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className={styles.container}>
        {!account ? (
          <div className={styles.welcome}>
            <h2>Welcome to Secure Messenger</h2>
            <p>Connect your wallet to get started with encrypted messaging on the blockchain.</p>
            <button
              className={styles.welcomeBtn}
              onClick={handleConnectWallet}
              disabled={isLoading}
            >
              {isLoading ? 'Connecting...' : 'Connect Wallet'}
            </button>
          </div>
        ) : !isRegistered ? (
          <div className={styles.mainContent}>
            <Register
              contract={contract}
              onRegistered={handleRegistered}
              isLoading={isLoading}
            />
          </div>
        ) : (
          <div className={styles.dashboard}>
            <aside className={styles.sidebar}>
              <UserList
                contract={contract}
                selectedUser={selectedUser}
                onUserSelect={setSelectedUser}
              />
            </aside>

            <main className={styles.mainPanel}>
              <div className={styles.tabs}>
                <button
                  className={`${styles.tab} ${activeTab === 'inbox' ? styles.active : ''}`}
                  onClick={() => setActiveTab('inbox')}
                >
                  Inbox
                </button>
                <button
                  className={`${styles.tab} ${activeTab === 'send' ? styles.active : ''}`}
                  onClick={() => setActiveTab('send')}
                >
                  Send Message
                </button>
              </div>

              <div className={styles.tabContent}>
                {activeTab === 'inbox' ? (
                  <Inbox contract={contract} currentAddress={account} isLoading={isLoading} />
                ) : (
                  <SendMessage
                    contract={contract}
                    selectedUser={selectedUser}
                    isLoading={isLoading}
                  />
                )}
              </div>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
