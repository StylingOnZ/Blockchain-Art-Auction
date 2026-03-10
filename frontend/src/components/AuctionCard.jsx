import React, { useState, useEffect } from 'react';
import { Clock, Gavel, User, Trophy, Eye, Edit2 } from 'lucide-react';
import { formatAddress } from '../utils/web3';
import { getImageUrl } from '../utils/api';
import { useToast } from './ToastContainer.jsx';
import UserName from './UserName.jsx';

const AuctionCard = ({ auction, onBid, onEnd, currentAccount, onViewDetail, onEdit }) => {
  const toast = useToast();
  const [timeLeft, setTimeLeft] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [showBidInput, setShowBidInput] = useState(false);

  useEffect(() => {
    const updateTimeLeft = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = auction.endTime - now;

      if (remaining <= 0) {
        setTimeLeft('Đã kết thúc');
        return;
      }

      const hours = Math.floor(remaining / 3600);
      const minutes = Math.floor((remaining % 3600) / 60);
      const seconds = remaining % 60;

      setTimeLeft(`${hours}g ${minutes}p ${seconds}s`);
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [auction.endTime]);

  const handleBid = () => {
    const bidValue = parseFloat(bidAmount);
    const currentBid = parseFloat(auction.highestBid);
    const startPrice = parseFloat(auction.startPrice);
    
    if (!bidAmount || isNaN(bidValue)) {
      toast.error('Vui lòng nhập số tiền đấu giá hợp lệ');
      return;
    }
    
    if (currentBid === 0 && bidValue < startPrice) {
      toast.error(`Giá đấu phải ≥ ${startPrice} ETH (giá khởi điểm)`);
      return;
    }
    
    if (currentBid > 0 && bidValue <= currentBid) {
      toast.error(`Giá đấu phải cao hơn ${currentBid} ETH (giá hiện tại)`);
      return;
    }
    
    onBid(auction.auctionId, bidAmount);
    setBidAmount('');
    setShowBidInput(false);
  };

  const parseArtData = () => {
    try {
      return JSON.parse(auction.artTokenURI);
    } catch {
      return {
        title: 'Tác phẩm nghệ thuật',
        description: '',
        artist: 'Không rõ',
        imageUrl: ''
      };
    }
  };

  const artData = parseArtData();
  const isEnded = auction.ended || Date.now() / 1000 >= auction.endTime;
  const isSeller = currentAccount && auction.seller.toLowerCase() === currentAccount.toLowerCase();
  const isHighestBidder = currentAccount && auction.highestBidder.toLowerCase() === currentAccount.toLowerCase();

  return (
    <div className="card">
      <div className="relative group">
        <img
          src={getImageUrl(artData.imageUrl)}
          alt={artData.title}
          className="w-full h-64 object-cover rounded-lg mb-4 cursor-pointer"
          onClick={() => onViewDetail && onViewDetail(auction)}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x300?text=Artwork';
          }}
        />

        {/* Xem chi tiết */}
        <div 
          className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 rounded-lg mb-4 flex items-center justify-center cursor-pointer"
          onClick={() => onViewDetail && onViewDetail(auction)}
        >
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white rounded-full p-3 shadow-lg">
            <Eye className="w-6 h-6 text-primary-600" />
          </div>
        </div>

        {isHighestBidder && !isEnded && (
          <div className="absolute top-2 right-2 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center space-x-1">
            <Trophy className="w-4 h-4" />
            <span>Đang dẫn đầu</span>
          </div>
        )}
      </div>

      <h3 className="text-xl font-bold text-gray-800 mb-2">{artData.title}</h3>
      
      {artData.description && (
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{artData.description}</p>
      )}

      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 flex items-center space-x-1">
            <User className="w-4 h-4" />
            <span>Nghệ sĩ:</span>
          </span>
          <span className="font-medium">{artData.artist}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 flex items-center space-x-1">
            <User className="w-4 h-4" />
            <span>Người bán:</span>
          </span>
          <UserName address={auction.seller} className="font-medium" />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-600 flex items-center space-x-1">
            <Gavel className="w-4 h-4" />
            <span>Giá hiện tại:</span>
          </span>
          <span className="font-bold text-primary-600">
            {auction.highestBid > 0
              ? `${auction.highestBid} ETH`
              : `${auction.startPrice} ETH (Khởi điểm)`
            }
          </span>
        </div>

        {auction.highestBidder !== '0x0000000000000000000000000000000000000000' && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Người đấu cao nhất:</span>
            <UserName address={auction.highestBidder} className="font-medium" />
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-gray-600 flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>Thời gian còn lại:</span>
          </span>
          <span className={`font-semibold ${isEnded ? 'text-red-600' : 'text-green-600'}`}>
            {timeLeft}
          </span>
        </div>
      </div>

      {!isEnded && !isSeller && currentAccount && (
        <div className="space-y-2">
          {isHighestBidder ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
              <p className="text-yellow-800 text-sm font-medium">
                🏆 Bạn đang dẫn đầu! Chờ người khác đấu giá.
              </p>
            </div>
          ) : showBidInput ? (
            <div className="flex space-x-2">
              <input
                type="number"
                step="0.001"
                min={parseFloat(auction.highestBid) + 0.001}
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                placeholder="Nhập giá đấu (ETH)"
                className="input-field flex-1"
              />
              <button onClick={handleBid} className="btn-primary">
                Đấu giá
              </button>
              <button onClick={() => setShowBidInput(false)} className="btn-secondary">
                Hủy
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowBidInput(true)}
              className="btn-primary w-full"
            >
              Đặt giá
            </button>
          )}
        </div>
      )}

      {isSeller && !auction.ended && (
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit && onEdit(auction)}
            className="btn-secondary flex-1 flex items-center justify-center space-x-2"
          >
            <Edit2 className="w-4 h-4" />
            <span>Chỉnh sửa</span>
          </button>
          {isEnded && (
            <button
              onClick={() => onEnd(auction.auctionId)}
              className="btn-primary flex-1"
            >
              Kết thúc & nhận tiền
            </button>
          )}
        </div>
      )}

      {isEnded && auction.ended && (
        <div className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-center font-medium">
          Phiên đấu giá đã kết thúc
        </div>
      )}
    </div>
  );
};

export default AuctionCard;
