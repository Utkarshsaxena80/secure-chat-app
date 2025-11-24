# Secure Messenger - React Frontend Setup Guide

## Project Structure

```
src/
├── App.jsx                    # Main application component
├── App.module.css            # Main styling with glassmorphism
├── main.jsx                  # Entry point
├── index.css                 # Global styles
├── components/
│   ├── Register.jsx          # User registration & key generation
│   ├── Register.module.css
│   ├── UserList.jsx          # Display all registered users
│   ├── UserList.module.css
│   ├── SendMessage.jsx       # Encrypt & send messages
│   ├── SendMessage.module.css
│   ├── Inbox.jsx            # View & decrypt received messages
│   └── Inbox.module.css
├── utils/
│   ├── crypto.js            # RSA encryption/decryption
│   └── ipfs.js              # IPFS upload functionality
└── abi/
    └── SecureMessenger.json # Smart contract ABI

```

## Features

- **Wallet Connection**: Connect MetaMask wallet
- **User Registration**: Generate RSA key pairs and register with username
- **Key Management**: Private key stored securely in browser localStorage
- **User Discovery**: Browse all registered users
- **Message Encryption**: RSA-OAEP encryption using recipient's public key
- **IPFS Upload**: Upload encrypted messages to IPFS
- **Blockchain Storage**: Store message metadata on Ethereum
- **Message Decryption**: Decrypt messages using your private key

## Installation & Setup

### 1. Install Dependencies

The project uses these key dependencies:
- **ethers v6** - For blockchain interaction
- **React 18** - UI framework
- **Vite** - Build tool (dev dependency)

If you encounter npm issues, use:
```bash
npm install --force
```

Or install specific packages:
```bash
npm install ethers react react-dom
npm install -D vite @vitejs/plugin-react typescript
```

### 2. Environment Variables

Create a `.env` file in the project root:

```
VITE_CONTRACT_ADDRESS=0x...your_contract_address...
VITE_IPFS_TOKEN=...your_nft_storage_token...
```

**IPFS Token Options:**
- Get a free token from [nft.storage](https://nft.storage)
- Or use [Pinata](https://pinata.cloud) tokens

**Contract Address:**
- Deploy your Solidity smart contract
- Copy the deployed contract address

### 3. Smart Contract Requirements

Your contract must implement:

```solidity
function register(string username, string pubKey) external
function getAllUsers() external view returns (address[])
function usernames(address) external view returns (string)
function pubKeys(address) external view returns (string)
function sendMessage(address receiver, string ipfsCID, bytes32 messageHash) external
function messageCount() external view returns (uint256)
function messages(uint256) external view returns (Message)

struct Message {
    address sender;
    address receiver;
    string ipfsCID;
    bytes32 messageHash;
    uint256 timestamp;
}
```

### 4. Build & Run

**Development:**
```bash
npm run dev
```
Access at `http://localhost:5173`

**Production Build:**
```bash
npm run build
```
Output goes to `dist/` folder

### 5. Using the Application

1. **Connect Wallet**: Click "Connect Wallet" button and approve MetaMask
2. **Register**: Enter username and click "Register & Generate Keys"
   - Private key stored in localStorage
   - RSA 2048-bit key pair generated
3. **Send Message**:
   - Select recipient from user list
   - Type your message
   - Click "Send Encrypted Message"
   - Message is encrypted, uploaded to IPFS, hash stored on blockchain
4. **View Inbox**:
   - Messages sent to your address appear in Inbox
   - Click "Decrypt Message" to read
   - Decryption uses your private key from localStorage

## Security Notes

- ⚠️ Private keys are stored in browser localStorage
- Use this for **development/testing only** in production
- For production: integrate with hardware wallets or key management services
- Never expose your private key or recovery phrases
- All encryption is done client-side in the browser

## Crypto Implementation

### RSA Key Generation
- Algorithm: RSA-OAEP
- Key Size: 2048 bits
- Hash: SHA-256
- Stored Format: PKCS8 (private), SPKI (public)
- Storage: Base64 encoded in localStorage

### Message Encryption
- Algorithm: RSA-OAEP
- Hash: SHA-256
- Recipient's public key required
- Produces base64-encoded ciphertext

### IPFS Upload
- Files uploaded to nft.storage
- Returns IPFS CID (content hash)
- Accessible via gateway: `https://nft.storage/{cid}`

### Blockchain Storage
- Contract stores CID + message hash
- Hash computed: `keccak256(encrypted_data)`
- Full encrypted data lives on IPFS
- Blockchain acts as immutable index

## Troubleshooting

### "vite: command not found"
```bash
npm install -D vite
npx vite build
```

### MetaMask Connection Issues
- Ensure MetaMask is installed
- Check you're on the correct network
- Try disconnecting/reconnecting wallet

### IPFS Upload Fails
- Verify `VITE_IPFS_TOKEN` is set correctly
- Check nft.storage token is still valid
- Ensure browser allows API requests

### Message Decryption Fails
- Verify you have the recipient's public key
- Check private key exists in localStorage
- Try decrypting with correct recipient account

## File Breakdown

### App.jsx
- Main application state management
- Wallet connection logic
- Tab routing (Inbox/SendMessage)
- Contract instance initialization

### components/Register.jsx
- RSA key pair generation
- User registration transaction
- LocalStorage key persistence

### components/UserList.jsx
- Fetches all registered users
- Displays username + address
- Selection state for message sending

### components/SendMessage.jsx
- Message composition
- RSA encryption with recipient public key
- IPFS upload
- Transaction submission

### components/Inbox.jsx
- Fetches messages for current address
- IPFS retrieval
- RSA decryption with private key
- Message display

### utils/crypto.js
- WebCrypto API for RSA operations
- Key generation (2048-bit RSA-OAEP)
- Encryption/decryption functions
- localStorage key management

### utils/ipfs.js
- NFT.storage API integration
- File upload handling
- CID retrieval
- Gateway URL generation

## Design

- **Modern Glassmorphism**: Frosted glass effect UI
- **Dark Theme**: #111 background with subtle gradients
- **Soft Accents**: Cyan (#64c8ff) + Teal (#6dd5d2)
- **Responsive**: Works on mobile and desktop
- **Smooth Animations**: 200-300ms transitions, fade-ins
- **Clean Typography**: System fonts, 150% body line-height

## Performance

- Lazy encryption/decryption (on-demand)
- Message caching in component state
- User list auto-refresh every 10 seconds
- IPFS data fetched only when decrypting
- No heavy dependencies (ethers is lightweight)

## Next Steps

1. Deploy Solidity contract to testnet
2. Set `VITE_CONTRACT_ADDRESS` in .env
3. Get `VITE_IPFS_TOKEN` from nft.storage
4. Run `npm run dev`
5. Test with MetaMask on testnet

Enjoy your encrypted messaging app!
