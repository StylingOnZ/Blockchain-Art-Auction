import React, { useState } from 'react';
import { X, Save, Clock, AlertCircle } from 'lucide-react';
import { uploadArtImage } from '../utils/api';
import { updateAuction, extendAuctionTime } from '../utils/contract';
import { useToast } from './ToastContainer.jsx';

const EditAuction = ({ auction, signer, onClose, onSuccess }) => {
  const toast = useToast();
  const [formData, setFormData] = useState(() => {
    try {
      const artData = JSON.parse(auction.artTokenURI);
      return {
        title: artData.title || '',
        description: artData.description || '',
        artist: artData.artist || ''
      };
    } catch {
      return { title: '', description: '', artist: '' };
    }
  });

  const [extendMinutes, setExtendMinutes] = useState('60');
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const canEdit = parseFloat(auction.highestBid) === 0 && !auction.ended;
  const canExtend = !auction.ended && Date.now() / 1000 < auction.endTime;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Kích thước ảnh phải nhỏ hơn 10MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateAuction = async (e) => {
    e.preventDefault();

    if (!canEdit) {
      toast.error('Không thể chỉnh sửa khi đã có người đấu giá');
      return;
    }

    if (!formData.title || !formData.artist) {
      toast.error('Tên tác phẩm và nghệ sĩ là bắt buộc');
      return;
    }

    setLoading(true);
    try {
      let uploadResult;

      if (imageFile) {
        // Upload ảnh mới
        uploadResult = await uploadArtImage(imageFile, {
          title: formData.title,
          description: formData.description,
          artist: formData.artist
        });
      } else {
        // Giữ ảnh cũ, chỉ cập nhật metadata
        const oldArtData = JSON.parse(auction.artTokenURI);
        uploadResult = {
          tokenURI: JSON.stringify({
            title: formData.title,
            description: formData.description,
            artist: formData.artist,
            imageUrl: oldArtData.imageUrl
          })
        };
      }

      await updateAuction(signer, auction.auctionId, uploadResult.tokenURI);
      toast.success('Cập nhật đấu giá thành công!');

      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Lỗi cập nhật đấu giá:', error);
      const errorMsg = error.reason || error.message || 'Cập nhật đấu giá thất bại';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleExtendTime = async () => {
    if (!canExtend) {
      toast.error('Không thể gia hạn cho phiên đấu giá đã kết thúc');
      return;
    }

    const minutes = parseInt(extendMinutes);
    if (isNaN(minutes) || minutes <= 0) {
      toast.error('Vui lòng nhập số phút hợp lệ');
      return;
    }

    setLoading(true);
    try {
      await extendAuctionTime(signer, auction.auctionId, minutes);
      toast.success(`Đã gia hạn thêm ${minutes} phút!`);

      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Lỗi gia hạn thời gian:', error);
      const errorMsg = error.reason || error.message || 'Gia hạn thời gian thất bại';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-auto animate-slide-in">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-900">
              Chỉnh sửa đấu giá #{auction.auctionId}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Cảnh báo */}
            {!canEdit && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">
                    Không thể chỉnh sửa thông tin
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    Không thể thay đổi chi tiết sau khi đã có người đấu giá.
                  </p>
                </div>
              </div>
            )}

            {/* Form cập nhật */}
            <form onSubmit={handleUpdateAuction} className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Cập nhật thông tin đấu giá
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên tác phẩm *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="input-field"
                  disabled={!canEdit || loading}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nghệ sĩ *
                </label>
                <input
                  type="text"
                  value={formData.artist}
                  onChange={(e) =>
                    setFormData({ ...formData, artist: e.target.value })
                  }
                  className="input-field"
                  disabled={!canEdit || loading}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="input-field"
                  rows={3}
                  disabled={!canEdit || loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cập nhật hình ảnh (không bắt buộc)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="input-field"
                  disabled={!canEdit || loading}
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Xem trước"
                    className="mt-2 w-32 h-32 object-cover rounded-lg"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={!canEdit || loading}
                className="btn-primary w-full flex items-center justify-center space-x-2"
              >
                <Save className="w-5 h-5" />
                <span>{loading ? 'Đang cập nhật...' : 'Cập nhật đấu giá'}</span>
              </button>
            </form>

            {/* Gia hạn thời gian */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Gia hạn thời gian đấu giá
              </h3>

              <div className="flex space-x-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số phút gia hạn
                  </label>
                  <input
                    type="number"
                    value={extendMinutes}
                    onChange={(e) => setExtendMinutes(e.target.value)}
                    className="input-field"
                    min="1"
                    disabled={!canExtend || loading}
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleExtendTime}
                    disabled={!canExtend || loading}
                    className="btn-secondary flex items-center space-x-2"
                  >
                    <Clock className="w-5 h-5" />
                    <span>Gia hạn</span>
                  </button>
                </div>
              </div>

              {!canExtend && (
                <p className="text-sm text-gray-500 mt-2">
                  Không thể gia hạn cho phiên đấu giá đã kết thúc
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditAuction;
