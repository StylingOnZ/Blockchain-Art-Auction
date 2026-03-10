# 🎨 Blockchain Art Auction Platform

Nền tảng đấu giá tranh nghệ thuật số minh bạch sử dụng blockchain Ethereum, React, Node.js và Solidity.

## 📋 Tính năng

- ✅ Kết nối ví MetaMask
- ✅ Tạo đấu giá tranh nghệ thuật
- ✅ Đặt giá thầu minh bạch trên blockchain
- ✅ Đếm ngược thời gian đấu giá real-time
- ✅ Upload và lưu trữ hình ảnh tranh
- ✅ Giao diện đẹp với TailwindCSS
- ✅ Smart contract an toàn với OpenZeppelin

## 🛠️ Công nghệ sử dụng

### Smart Contract
- Solidity ^0.8.20
- Hardhat
- OpenZeppelin Contracts
- Ethers.js v6

### Backend
- Node.js
- Express.js
- Multer (upload file)
- CORS

### Frontend
- React 18
- TailwindCSS
- Ethers.js v6
- Axios
- Lucide React (icons)

## 📦 Yêu cầu hệ thống

- Node.js v16 trở lên
- npm hoặc yarn
- MetaMask extension
- Git

## 🚀 Hướng dẫn cài đặt và chạy

### Bước 1: Cài đặt dependencies

```bash
# Cài đặt dependencies cho smart contract
npm install

# Cài đặt dependencies cho backend
cd backend
npm install
cd ..

# Cài đặt dependencies cho frontend
cd frontend
npm install
cd ..
```

### Bước 2: Chạy Hardhat Node (Terminal 1)

Mở terminal đầu tiên và chạy:

```bash
npx hardhat node
```

**Quan trọng:** Giữ terminal này chạy! Đây là blockchain local của bạn.

Bạn sẽ thấy danh sách các tài khoản test với private keys. Lưu lại để import vào MetaMask.

### Bước 3: Deploy Smart Contract (Terminal 2)

Mở terminal thứ hai và chạy:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Bạn sẽ thấy địa chỉ contract được deploy. Contract artifacts sẽ tự động được copy vào frontend.

### Bước 4: Chạy Backend API (Terminal 3)

Mở terminal thứ ba và chạy:

```bash
cd backend
npm start
```

Backend sẽ chạy tại: http://localhost:5000

### Bước 5: Chạy Frontend (Terminal 4)

Mở terminal thứ tư và chạy:

```bash
cd frontend
npm start
```

Frontend sẽ tự động mở tại: http://localhost:3000

## 🦊 Cấu hình MetaMask

### 1. Thêm Localhost Network

- Mở MetaMask
- Click vào network dropdown (góc trên bên trái)
- Click "Add Network" → "Add a network manually"
- Điền thông tin:
  - **Network Name:** Localhost 8545
  - **RPC URL:** http://127.0.0.1:8545
  - **Chain ID:** 1337
  - **Currency Symbol:** ETH

### 2. Import Test Account

- Click vào account icon → "Import Account"
- Paste private key từ Hardhat Node (terminal 1)
- Chọn account đầu tiên để có nhiều ETH test

**Lưu ý:** Đây là test account, không bao giờ dùng cho mainnet!

### 3. Kết nối với ứng dụng

- Truy cập http://localhost:3000
- Click "Connect Wallet"
- Chọn account và approve

## 📖 Hướng dẫn sử dụng

### Tạo đấu giá mới

1. Click tab "Create Auction"
2. Upload hình ảnh tranh (PNG, JPG, GIF, max 10MB)
3. Điền thông tin:
   - **Title:** Tên tác phẩm
   - **Description:** Mô tả (optional)
   - **Artist:** Tên nghệ sĩ (optional)
   - **Starting Price:** Giá khởi điểm (ETH)
   - **Duration:** Thời gian đấu giá (phút)
4. Click "Create Auction"
5. Confirm transaction trong MetaMask

### Đặt giá thầu

1. Xem danh sách đấu giá trong tab "Browse Auctions"
2. Click "Place Bid" trên tranh bạn muốn
3. Nhập số tiền cao hơn giá hiện tại
4. Click "Bid" và confirm transaction

### Kết thúc đấu giá

- Sau khi hết thời gian, người bán click "End Auction & Claim"
- ETH sẽ được chuyển cho người bán
- Người thắng được ghi nhận trên blockchain

### Rút tiền bid bị outbid

- Nếu bid của bạn bị vượt qua, bạn có thể rút lại ETH
- Gọi function `withdrawBid(auctionId)` từ contract

## 🏗️ Cấu trúc project

```
Blockchain Art Auction/
├── contracts/              # Smart contracts
│   └── ArtAuction.sol
├── scripts/               # Deploy scripts
│   └── deploy.js
├── test/                  # Contract tests
│   └── ArtAuction.test.js
├── backend/               # Backend API
│   ├── server.js
│   ├── package.json
│   └── uploads/          # Uploaded images
├── frontend/              # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── utils/        # Web3 & API utilities
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── hardhat.config.js
├── package.json
└── README.md
```

## 🧪 Chạy tests

```bash
npx hardhat test
```

## 🔧 Troubleshooting

### Lỗi "Nonce too high"
- Reset MetaMask account: Settings → Advanced → Clear activity tab data

### Lỗi "Contract not deployed"
- Đảm bảo Hardhat node đang chạy
- Deploy lại contract: `npx hardhat run scripts/deploy.js --network localhost`

### Lỗi "Cannot connect to backend"
- Kiểm tra backend đang chạy tại port 5000
- Kiểm tra CORS settings

### Frontend không load được hình ảnh
- Kiểm tra backend đang chạy
- Kiểm tra folder `backend/uploads` tồn tại

## 📝 Smart Contract Functions

### Người dùng
- `createAuction(artTokenURI, startPrice, duration)` - Tạo đấu giá mới
- `placeBid(auctionId)` - Đặt giá thầu (payable)
- `endAuction(auctionId)` - Kết thúc đấu giá
- `withdrawBid(auctionId)` - Rút tiền bid bị outbid

### View Functions
- `getAuction(auctionId)` - Xem thông tin đấu giá
- `getAllActiveAuctions()` - Xem tất cả đấu giá đang active
- `getAuctionsBySeller(seller)` - Xem đấu giá của người bán

## 🔐 Bảo mật

- ✅ ReentrancyGuard từ OpenZeppelin
- ✅ Ownable pattern
- ✅ Input validation
- ✅ Safe transfer patterns
- ✅ No hardcoded values

## 🎯 Các bước tiếp theo (nếu có thời gian)

- [ ] Thêm IPFS để lưu trữ hình ảnh phi tập trung
- [ ] Tạo NFT cho người thắng đấu giá
- [ ] Thêm history và analytics
- [ ] Deploy lên testnet (Sepolia, Goerli)
- [ ] Thêm notification system
- [ ] Mobile responsive improvements

## 📄 License

MIT License

## 👨‍💻 Developer

Phát triển trong 1 ngày cho demo blockchain art auction platform.

---

## ⚡ Quick Start (TL;DR)

```bash
# Terminal 1: Blockchain
npx hardhat node

# Terminal 2: Deploy
npx hardhat run scripts/deploy.js --network localhost

# Terminal 3: Backend
cd backend && npm install && npm start

# Terminal 4: Frontend
cd frontend && npm install && npm start

# Mở http://localhost:3000 và connect MetaMask!
```

**Chúc bạn thành công! 🚀**
