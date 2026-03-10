import React, { useState, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  Gavel,
  Trophy,
  Copy,
  ExternalLink,
  RefreshCw,
  Edit2,
  Save,
  X
} from 'lucide-react';
import { formatAddress, formatEther } from '../utils/web3';
import { getAuctionsBySeller } from '../utils/contract';
import { getUserProfile, updateUserProfile } from '../utils/api';
import { useToast } from './ToastContainer.jsx';

const Profile = ({ account, provider, signer }) => {
  const toast = useToast();
  const [balance, setBalance] = useState('0');
  const [myAuctions, setMyAuctions] = useState([]);
  const [stats, setStats] = useState({
    totalAuctions: 0,
    activeAuctions: 0,
    totalEarned: 0,
    wonAuctions: 0
  });
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', bio: '' });

  useEffect(() => {
    if (account && provider) loadProfileData();
    // eslint-disable-next-line
  }, [account, provider]);

  const loadProfileData = async () => {
    try {
      setLoading(true);

      const userProfile = await getUserProfile(account);
      setProfile(userProfile);
      if (userProfile) {
        setProfileForm({
          name: userProfile.name || '',
          bio: userProfile.bio || ''
        });
      }

      const balanceWei = await provider.getBalance(account);
      setBalance(formatEther(balanceWei));

      const auctions = await getAuctionsBySeller(provider, account);
      setMyAuctions(auctions);

      const activeCount = auctions.filter(a => a.active && !a.ended).length;
      const totalEarned = auctions
        .filter(a => a.ended && parseFloat(a.highestBid) > 0)
        .reduce((sum, a) => sum + parseFloat(a.highestBid), 0);

      setStats({
        totalAuctions: auctions.length,
        activeAuctions: activeCount,
        totalEarned: totalEarned.toFixed(4),
        wonAuctions: 0
      });
    } catch (err) {
      console.error(err);
      toast.error('Không thể tải dữ liệu hồ sơ');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!profileForm.name.trim()) {
      toast.error('Tên hiển thị không được để trống');
      return;
    }

    try {
      const updated = await updateUserProfile(account, profileForm);
      setProfile(updated);
      setIsEditingProfile(false);
      toast.success('Cập nhật hồ sơ thành công');
    } catch {
      toast.error('Cập nhật hồ sơ thất bại');
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
    toast.success('Đã sao chép địa chỉ ví');
  };

  if (!account) {
    return (
      <div className="text-center py-20">
        <div className="card max-w-md mx-auto">
          <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Chưa kết nối ví</h2>
          <p className="text-gray-600">
            Vui lòng kết nối ví để xem hồ sơ của bạn
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="card mb-8">
        <div className="flex justify-between mb-6">
          <div className="flex space-x-4">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center">
              <Wallet className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                {profile?.name || 'Hồ sơ của tôi'}
              </h1>
              <div className="flex items-center space-x-2 mt-1">
                <code className="bg-gray-100 px-3 py-1 rounded text-sm">
                  {formatAddress(account)}
                </code>
                <button onClick={copyAddress}>
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              {profile?.bio && <p className="text-sm text-gray-600 mt-2">{profile.bio}</p>}
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setIsEditingProfile(!isEditingProfile)}
              className="btn-secondary flex items-center space-x-2"
            >
              <Edit2 className="w-4 h-4" />
              <span>Chỉnh sửa</span>
            </button>
            <button
              onClick={loadProfileData}
              className="btn-secondary flex items-center space-x-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading && 'animate-spin'}`} />
              <span>Làm mới</span>
            </button>
          </div>
        </div>

        {/* Edit profile */}
        {isEditingProfile && (
          <div className="bg-gray-50 p-6 rounded-lg mb-6">
            <h3 className="font-semibold mb-4">Chỉnh sửa hồ sơ</h3>
            <div className="space-y-4">
              <input
                value={profileForm.name}
                onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                placeholder="Tên hiển thị"
                className="input-field"
              />
              <textarea
                value={profileForm.bio}
                onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="Giới thiệu ngắn"
                rows={3}
                className="input-field"
              />
              <div className="flex space-x-2">
                <button onClick={handleSaveProfile} className="btn-primary">
                  <Save className="w-4 h-4" /> Lưu
                </button>
                <button onClick={() => setIsEditingProfile(false)} className="btn-secondary">
                  <X className="w-4 h-4" /> Hủy
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Balance */}
        <div className="bg-gradient-to-br from-primary-50 to-purple-50 p-6 rounded-xl">
          <p className="text-sm text-gray-600">Số dư ví</p>
          <p className="text-4xl font-bold">
            {loading ? '...' : `${balance} ETH`}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Stat icon={<Gavel />} value={stats.totalAuctions} label="Tổng đấu giá" />
        <Stat icon={<TrendingUp />} value={stats.activeAuctions} label="Đang hoạt động" />
        <Stat icon={<Wallet />} value={stats.totalEarned} label="ETH đã nhận" />
        <Stat icon={<Trophy />} value={stats.wonAuctions} label="Đấu giá thắng" />
      </div>

      {/* My auctions */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-4">Đấu giá của tôi</h2>

        {loading ? (
          <p>Đang tải...</p>
        ) : myAuctions.length === 0 ? (
          <p className="text-gray-600">Bạn chưa tạo đấu giá nào</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th>ID</th>
                <th>Trạng thái</th>
                <th>Giá khởi điểm</th>
                <th>Giá cao nhất</th>
                <th>Người đấu</th>
                <th>Kết thúc</th>
              </tr>
            </thead>
            <tbody>
              {myAuctions.map(a => (
                <tr key={a.auctionId} className="border-b">
                  <td>#{a.auctionId}</td>
                  <td>{a.ended ? 'Đã kết thúc' : 'Đang diễn ra'}</td>
                  <td>{a.startPrice} ETH</td>
                  <td>{a.highestBid || '-'}</td>
                  <td>
                    {a.highestBidder !==
                    '0x0000000000000000000000000000000000000000'
                      ? formatAddress(a.highestBidder)
                      : '-'}
                  </td>
                  <td>{new Date(a.endTime * 1000).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const Stat = ({ icon, value, label }) => (
  <div className="card text-center">
    <div className="flex justify-center mb-2 text-primary-600">{icon}</div>
    <p className="text-2xl font-bold">{value}</p>
    <p className="text-sm text-gray-600">{label}</p>
  </div>
);

export default Profile;
