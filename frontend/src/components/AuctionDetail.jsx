import React, { useState, useEffect } from 'react';
import { X, Clock, Gavel, User, Trophy, Heart, Send, MessageCircle, TrendingUp } from 'lucide-react';
import { formatAddress } from '../utils/web3';
import { getImageUrl } from '../utils/api';
import { useToast } from './ToastContainer.jsx';
import UserName from './UserName.jsx';
import BidHistory from './BidHistory.jsx';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const AuctionDetail = ({ auction, onClose, onBid, onEnd, currentAccount, provider }) => {
  const toast = useToast();
  const [timeLeft, setTimeLeft] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('comments');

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

  const loadComments = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/comments/${auction.auctionId}`);
      setComments(response.data.data || []);
    } catch (error) {
      console.error('Lỗi tải bình luận:', error);
    }
  };

  useEffect(() => {
    loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auction.auctionId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !currentAccount) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/comments/${auction.auctionId}`, {
        text: newComment,
        author: formatAddress(currentAccount),
        authorAddress: currentAccount
      });

      setComments([response.data.data, ...comments]);
      setNewComment('');
    } catch (error) {
      console.error('Lỗi thêm bình luận:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLikeComment = async (commentId) => {
    try {
      const response = await axios.post(
        `${API_URL}/api/comments/${auction.auctionId}/${commentId}/like`
      );
      setComments(comments.map(c => c.id === commentId ? response.data.data : c));
    } catch (error) {
      console.error('Lỗi thả tim:', error);
    }
  };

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
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-2xl max-w-6xl w-full mx-auto animate-slide-in">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
            {/* Left: Image */}
            <div className="relative">
              <img
                src={getImageUrl(artData.imageUrl)}
                alt={artData.title}
                className="w-full h-auto rounded-lg shadow-lg"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/600x400?text=Artwork';
                }}
              />
              {isHighestBidder && !isEnded && (
                <div className="absolute top-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-full font-semibold flex items-center space-x-2 shadow-lg">
                  <Trophy className="w-5 h-5" />
                  <span>Bạn đang dẫn đầu</span>
                </div>
              )}
            </div>

            {/* Right: Details */}
            <div className="flex flex-col">
              <div className="flex-1 overflow-y-auto max-h-[70vh]">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  {artData.title}
                </h2>
                <p className="text-lg text-gray-600 mb-4">
                  Nghệ sĩ: {artData.artist}
                </p>

                {artData.description && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">
                      Mô tả
                    </h3>
                    <p className="text-gray-600">{artData.description}</p>
                  </div>
                )}

                <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>Người bán</span>
                    </span>
                    <UserName address={auction.seller} className="font-medium" />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 flex items-center space-x-2">
                      <Gavel className="w-4 h-4" />
                      <span>Giá hiện tại</span>
                    </span>
                    <span className="font-bold text-primary-600 text-xl">
                      {auction.highestBid > 0
                        ? `${auction.highestBid} ETH`
                        : `${auction.startPrice} ETH (Khởi điểm)`}
                    </span>
                  </div>

                  {auction.highestBidder !==
                    '0x0000000000000000000000000000000000000000' && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Người đấu cao nhất</span>
                      <UserName
                        address={auction.highestBidder}
                        className="font-medium"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>Thời gian còn lại</span>
                    </span>
                    <span
                      className={`font-semibold ${
                        isEnded ? 'text-red-600' : 'text-green-600'
                      }`}
                    >
                      {timeLeft}
                    </span>
                  </div>
                </div>

                {!isEnded && !isSeller && currentAccount && (
                  <div className="mb-6">
                    {isHighestBidder ? (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                        <p className="text-yellow-800 font-medium">
                          🏆 Bạn đang dẫn đầu! Hãy chờ người khác đấu giá.
                        </p>
                      </div>
                    ) : (
                      <>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Đặt giá đấu
                        </label>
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
                        </div>
                      </>
                    )}
                  </div>
                )}

                {isEnded && isSeller && !auction.ended && (
                  <button
                    onClick={() => onEnd(auction.auctionId)}
                    className="btn-primary w-full mb-6"
                  >
                    Kết thúc & nhận tiền
                  </button>
                )}

                <div className="border-t pt-6">
                  <div className="flex space-x-2 mb-6 border-b">
                    <button
                      onClick={() => setActiveTab('bids')}
                      className={`flex items-center space-x-2 px-4 py-2 font-medium transition-colors border-b-2 ${
                        activeTab === 'bids'
                          ? 'border-primary-600 text-primary-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <TrendingUp className="w-5 h-5" />
                      <span>Lịch sử đấu giá</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('comments')}
                      className={`flex items-center space-x-2 px-4 py-2 font-medium transition-colors border-b-2 ${
                        activeTab === 'comments'
                          ? 'border-primary-600 text-primary-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Bình luận ({comments.length})</span>
                    </button>
                  </div>

                  {activeTab === 'bids' && (
                    <BidHistory auction={auction} provider={provider} />
                  )}

                  {activeTab === 'comments' && (
                    <div>
                      {currentAccount && (
                        <form onSubmit={handleAddComment} className="mb-6">
                          <div className="flex space-x-2">
                            <input
                              type="text"
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              placeholder="Viết bình luận..."
                              className="input-field flex-1"
                              disabled={loading}
                            />
                            <button
                              type="submit"
                              disabled={loading || !newComment.trim()}
                              className="btn-primary flex items-center space-x-2"
                            >
                              <Send className="w-4 h-4" />
                              <span>Gửi</span>
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="space-y-4 max-h-64 overflow-y-auto">
                        {comments.length === 0 ? (
                          <p className="text-gray-500 text-center py-8">
                            Chưa có bình luận nào. Hãy là người đầu tiên!
                          </p>
                        ) : (
                          comments.map((comment) => (
                            <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <span className="font-semibold text-gray-900">
                                    {comment.author}
                                  </span>
                                  <span className="text-xs text-gray-500 ml-2">
                                    {new Date(comment.timestamp).toLocaleString()}
                                  </span>
                                </div>
                                <button
                                  onClick={() => handleLikeComment(comment.id)}
                                  className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors"
                                >
                                  <Heart className="w-4 h-4" />
                                  <span className="text-sm">{comment.likes}</span>
                                </button>
                              </div>
                              <p className="text-gray-700">{comment.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionDetail;
