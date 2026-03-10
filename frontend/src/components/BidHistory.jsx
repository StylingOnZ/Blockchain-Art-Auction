import React, { useState, useEffect } from 'react';
import { TrendingUp, Clock, User, Trophy } from 'lucide-react';
import { getBidHistory } from '../utils/contract';
import UserName from './UserName.jsx';

const BidHistory = ({ auction, provider }) => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBidHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auction.auctionId]);

  const loadBidHistory = async () => {
    try {
      setLoading(true);
      const history = await getBidHistory(provider, auction.auctionId);
      // Sắp xếp theo thời gian giảm dần (mới nhất trước)
      const sortedBids = history.sort((a, b) => b.timestamp - a.timestamp);
      setBids(sortedBids);
    } catch (error) {
      console.error('Lỗi tải lịch sử đấu giá:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return `${diff} giây trước`;
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        <p className="text-sm text-gray-500 mt-2">
          Đang tải lịch sử đấu giá...
        </p>
      </div>
    );
  }

  if (bids.length === 0) {
    return (
      <div className="text-center py-8">
        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Chưa có lượt đấu giá nào</p>
        <p className="text-sm text-gray-400 mt-1">
          Hãy là người đầu tiên đặt giá!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-primary-600" />
          <span>Lịch sử đấu giá ({bids.length})</span>
        </h3>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {bids.map((bid, index) => {
          const isHighest = index === 0;
          const isWinning =
            bid.bidder.toLowerCase() === auction.highestBidder.toLowerCase();

          return (
            <div
              key={`${bid.bidder}-${bid.timestamp}`}
              className={`p-4 rounded-lg border-2 transition-all ${
                isWinning
                  ? 'bg-yellow-50 border-yellow-300'
                  : 'bg-gray-50 border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <User className="w-4 h-4 text-gray-500" />
                    <UserName
                      address={bid.bidder}
                      className={`font-medium ${
                        isWinning ? 'text-yellow-800' : 'text-gray-900'
                      }`}
                    />

                    {isWinning && (
                      <span className="inline-flex items-center space-x-1 bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full">
                        <Trophy className="w-3 h-3" />
                        <span>Đang dẫn đầu</span>
                      </span>
                    )}

                    {isHighest && !isWinning && (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                        Mới nhất
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1 text-gray-600">
                      <Clock className="w-3 h-3" />
                      <span>{formatTime(bid.timestamp)}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-xl font-bold ${
                      isWinning ? 'text-yellow-700' : 'text-primary-600'
                    }`}
                  >
                    {bid.amount} ETH
                  </div>
                  {index > 0 && (
                    <div className="text-xs text-gray-500 mt-1">
                      +{(
                        parseFloat(bid.amount) -
                        parseFloat(
                          bids[index + 1]?.amount || auction.startPrice
                        )
                      ).toFixed(4)}{' '}
                      ETH
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Thống kê */}
      <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-sm text-gray-600">Tổng lượt đấu</p>
          <p className="text-lg font-bold text-gray-900">{bids.length}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Giá khởi điểm</p>
          <p className="text-lg font-bold text-gray-900">
            {auction.startPrice} ETH
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Giá hiện tại</p>
          <p className="text-lg font-bold text-primary-600">
            {auction.highestBid} ETH
          </p>
        </div>
      </div>
    </div>
  );
};

export default BidHistory;
