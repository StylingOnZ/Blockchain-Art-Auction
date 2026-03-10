import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import AuctionCard from './AuctionCard.jsx';
import AuctionDetail from './AuctionDetail.jsx';
import EditAuction from './EditAuction.jsx';
import { getAllActiveAuctions } from '../utils/contract';
import { placeBid, endAuction } from '../utils/contract';
import { useToast } from './ToastContainer.jsx';

const AuctionList = ({ provider, signer, currentAccount, refreshTrigger }) => {
  const toast = useToast();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAuction, setSelectedAuction] = useState(null);
  const [editingAuction, setEditingAuction] = useState(null);

  const loadAuctions = async () => {
    try {
      setLoading(true);
      setError('');
      const activeAuctions = await getAllActiveAuctions(provider);
      setAuctions(activeAuctions);
    } catch (err) {
      console.error('Lỗi tải danh sách đấu giá:', err);
      setError('Không thể tải danh sách đấu giá');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (provider) {
      loadAuctions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider, refreshTrigger]);

  const handleBid = async (auctionId, bidAmount) => {
    try {
      await placeBid(signer, auctionId, bidAmount);
      toast.success('Đặt giá thành công!');
      loadAuctions();
    } catch (err) {
      console.error('Lỗi đặt giá:', err);
      const errorMsg = err.reason || err.message || 'Đặt giá thất bại';
      toast.error(errorMsg);
    }
  };

  const handleEndAuction = async (auctionId) => {
    try {
      await endAuction(signer, auctionId);
      toast.success('Kết thúc đấu giá thành công!');
      loadAuctions();
    } catch (err) {
      console.error('Lỗi kết thúc đấu giá:', err);
      const errorMsg = err.reason || err.message || 'Không thể kết thúc đấu giá';
      toast.error(errorMsg);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Đang tải danh sách đấu giá...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
        <button onClick={loadAuctions} className="btn-primary">
          Thử lại
        </button>
      </div>
    );
  }

  if (auctions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">
          Hiện chưa có phiên đấu giá nào đang diễn ra
        </p>
        <button onClick={loadAuctions} className="btn-secondary">
          Làm mới
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">
          Phiên đấu giá đang diễn ra ({auctions.length})
        </h2>
        <button
          onClick={loadAuctions}
          className="flex items-center space-x-2 bg-white text-primary-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Làm mới</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {auctions.map((auction) => (
          <AuctionCard
            key={auction.auctionId}
            auction={auction}
            onBid={handleBid}
            onEnd={handleEndAuction}
            onViewDetail={setSelectedAuction}
            onEdit={setEditingAuction}
            currentAccount={currentAccount}
          />
        ))}
      </div>

      {/* Chi tiết đấu giá */}
      {selectedAuction && (
        <AuctionDetail
          auction={selectedAuction}
          onClose={() => setSelectedAuction(null)}
          onBid={handleBid}
          onEnd={handleEndAuction}
          currentAccount={currentAccount}
          provider={provider}
        />
      )}

      {/* Chỉnh sửa đấu giá */}
      {editingAuction && (
        <EditAuction
          auction={editingAuction}
          signer={signer}
          onClose={() => setEditingAuction(null)}
          onSuccess={() => {
            loadAuctions();
            setEditingAuction(null);
          }}
        />
      )}
    </div>
  );
};

export default AuctionList;
