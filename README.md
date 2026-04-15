# Secure Cloud Storage System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/Frontend-React-61dafb.svg)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933.svg)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/Database-SQLite-07405e.svg)](https://www.sqlite.org/)

A secure, self-hosted cloud storage solution featuring end-to-end encryption using a hybrid RSA and AES-256 architecture. This system ensures that only authorized users can access and decrypt their files, providing a high level of privacy and security.

## 🚀 Features

- **End-to-End Encryption**: All files are encrypted client-side before being uploaded to the server.
- **Hybrid Cryptography**:
  - **RSA (4096-bit)**: Used for secure key exchange and public-key identity management.
  - **AES-256-CBC**: Used for fast and secure file data encryption.
- **Zero-Knowledge Architecture**: The server never sees the user's plain-text password or private keys in unencrypted form.
- **Secure Key Management**: User private keys are encrypted with their account password using AES-256 before storage.
- **Group Collaboration**: Securely share files within defined groups with separate group-level encryption.
- **Modern UI**: Clean, responsive interface built with React and Semantic UI.

## 🏗️ Architecture

```mermaid
graph TD
    User((User)) -->|Browser| Client[React Frontend]
    Client -->|Encrypted Data| Server[Node.js Express Backend]
    Server -->|Metadata| DB[(SQLite Database)]
    Server -->|Encrypted Files| Disk[Local Storage/Uploads]
    
    subgraph Security Layer
    Client -->|AES Encryption| AES[AES-256]
    Client -->|RSA Key Pair| RSA[RSA-4096]
    end
```

## 🛠️ Project Structure

- `/client`: React-based frontend application.
- `/server`: Node.js/Express backend with SQLite integration.
- `/docs`: Project reports, technical specifications, and LaTeX source.

## 🚦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or later)
- [npm](https://www.npmjs.com/)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/arun6184/Secure-Cloud-Storage-System.git
   cd Secure-Cloud-Storage-System
   ```

2. **Install dependencies for all components**:
   ```bash
   npm run install:all
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in both `client/` and `server/` based on the provided `.env.example` files.

### Running the Application

To start both the client and server concurrently:
```bash
npm run dev
```

The application will be available at:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`

## 🛡️ Security Details

This application implements a robust security model:
1. **User Registration**: A new RSA-4096 key pair is generated. The private key is encrypted with the user's password (via AES-256) and sent to the server. The server stores only the public key and the *encrypted* private key.
2. **File Upload**: A random AES key is generated for every file. The file is encrypted with this AES key. The AES key itself is then encrypted with the user's public key (RSA).
3. **File Download**: The encrypted file and the encrypted AES key are fetched. The user's private key (decrypted locally using their password) is used to decrypt the AES key, which then decrypts the file data.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.
