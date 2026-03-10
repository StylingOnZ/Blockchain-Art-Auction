import React, { useState, useEffect } from 'react';
import Header from './components/Header.jsx';
import CreateAuction from './components/CreateAuction.jsx';
import AuctionList from './components/AuctionList.jsx';
import Profile from './components/Profile.jsx';
import Footer from './components/Footer.jsx';
import LandingPage from './components/LandingPage.jsx';
import { ToastProvider, useToast } from './components/ToastContainer.jsx';
import { connectWallet, switchToLocalNetwork } from './utils/web3';

function AppContent() {
  const toast = useToast();
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [activeTab, setActiveTab] = useState('auctions');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showLanding, setShowLanding] = useState(true);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' }).then(accounts => {
        if (accounts.length > 0) handleConnect();
      });

      window.ethereum.on('accountsChanged', accounts => {
        if (accounts.length > 0) handleConnect();
        else {
          setAccount(null);
          setProvider(null);
          setSigner(null);
        }
      });

      window.ethereum.on('chainChanged', () => window.location.reload());
    }
    // eslint-disable-next-line
  }, []);

  const handleConnect = async () => {
    try {
      const { address, signer, provider, chainId } = await connectWallet();

      if (chainId !== 1337 && chainId !== 31337) {
        const ok = window.confirm(
          'Vui lòng chuyển sang mạng Localhost (Chain ID: 1337).'
        );
        if (ok) {
          await switchToLocalNetwork();
          window.location.reload();
          return;
        }
      }

      setAccount(address);
      setSigner(signer);
      setProvider(provider);
      setShowLanding(false);
      toast.success('Kết nối ví thành công!');
    } catch (err) {
      toast.error('Không thể kết nối ví');
    }
  };

  const handleAuctionCreated = () => {
    setActiveTab('auctions');
    setRefreshTrigger(v => v + 1);
  };

  if (showLanding && !account) {
    return <LandingPage onGetStarted={handleConnect} />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header account={account} onConnect={handleConnect} />

      <div className="flex max-w-7xl mx-auto px-4 py-8 gap-6">
        {/* SIDEBAR */}
        <aside className="w-64 bg-white rounded-xl shadow-lg p-4 space-y-2 h-fit">
          <button
            onClick={() => setActiveTab('auctions')}
            className={`w-full text-left px-4 py-3 rounded-lg font-medium ${
              activeTab === 'auctions'
                ? 'bg-primary-600 text-white'
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            📦 Phiên đấu giá
          </button>

          <button
            onClick={() => setActiveTab('create')}
            className={`w-full text-left px-4 py-3 rounded-lg font-medium ${
              activeTab === 'create'
                ? 'bg-primary-600 text-white'
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            ➕ Tạo đấu giá
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-3 rounded-lg font-medium ${
              activeTab === 'profile'
                ? 'bg-primary-600 text-white'
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            👤 Hồ sơ cá nhân
          </button>
        </aside>

        {/* CONTENT */}
        <section className="flex-1">
          {activeTab === 'create' && (
            <CreateAuction
              signer={signer}
              onAuctionCreated={handleAuctionCreated}
            />
          )}

          {activeTab === 'profile' && (
            <Profile account={account} provider={provider} signer={signer} />
          )}

          {activeTab === 'auctions' && (
            <AuctionList
              provider={provider}
              signer={signer}
              currentAccount={account}
              refreshTrigger={refreshTrigger}
            />
          )}
        </section>
      </div>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
