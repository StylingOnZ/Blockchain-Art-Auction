import React, { useState } from 'react';
import { Upload, Loader } from 'lucide-react';
import { uploadArtImage } from '../utils/api';
import { createAuction } from '../utils/contract';
import { useToast } from './ToastContainer.jsx';

const CreateAuction = ({ signer, onAuctionCreated }) => {
  const toast = useToast();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    artist: '',
    startPrice: '',
    duration: '60'
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!imageFile) {
      setError('Vui lòng chọn hình ảnh');
      return;
    }

    if (!signer) {
      setError('Vui lòng kết nối ví');
      return;
    }

    setLoading(true);

    try {
      // Upload ảnh lên backend
      const uploadResult = await uploadArtImage(imageFile, {
        title: formData.title,
        description: formData.description,
        artist: formData.artist
      });

      // Tạo đấu giá trên blockchain
      const auctionId = await createAuction(
        signer,
        uploadResult.tokenURI,
        formData.startPrice,
        parseInt(formData.duration)
      );

      toast.success(`Tạo đấu giá thành công! ID: ${auctionId}`);

      // Reset form
      setFormData({
        title: '',
        description: '',
        artist: '',
        startPrice: '',
        duration: '60'
      });
      setImageFile(null);
      setImagePreview(null);
      setError('');

      if (onAuctionCreated) {
        onAuctionCreated();
      }
    } catch (err) {
      console.error('Lỗi tạo đấu giá:', err);
      const errorMsg = err.message || 'Tạo đấu giá thất bại';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Tạo đấu giá mới
      </h2>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Hình ảnh tác phẩm */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hình ảnh tác phẩm *
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-500 transition-colors">
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Xem trước"
                  className="max-h-64 mx-auto rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview(null);
                  }}
                  className="mt-2 text-sm text-red-600 hover:text-red-800"
                >
                  Xóa ảnh
                </button>
              </div>
            ) : (
              <div>
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <label className="cursor-pointer">
                  <span className="text-primary-600 hover:text-primary-700 font-medium">
                    Tải ảnh lên
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
                <p className="text-sm text-gray-500 mt-1">
                  PNG, JPG, GIF tối đa 10MB
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Tiêu đề */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tên tác phẩm *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
            className="input-field"
            placeholder="Nhập tên tác phẩm"
          />
        </div>

        {/* Mô tả */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mô tả
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows="3"
            className="input-field"
            placeholder="Mô tả tác phẩm"
          />
        </div>

        {/* Nghệ sĩ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tên nghệ sĩ
          </label>
          <input
            type="text"
            name="artist"
            value={formData.artist}
            onChange={handleInputChange}
            className="input-field"
            placeholder="Nhập tên nghệ sĩ"
          />
        </div>

        {/* Giá & thời gian */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Giá khởi điểm (ETH) *
            </label>
            <input
              type="number"
              name="startPrice"
              value={formData.startPrice}
              onChange={handleInputChange}
              required
              step="0.001"
              min="0.001"
              className="input-field"
              placeholder="0.1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thời gian (phút) *
            </label>
            <input
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              required
              min="1"
              className="input-field"
              placeholder="60"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              <span>Đang tạo đấu giá...</span>
            </>
          ) : (
            <span>Tạo đấu giá</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default CreateAuction;
