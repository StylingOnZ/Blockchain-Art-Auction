import React from 'react';
import { Palette, Wallet } from 'lucide-react';
import { formatAddress } from '../utils/web3';

const Header = ({ account, onConnect }) => {
  return (
    <header className="sticky top-0 z-50 backdrop-blur bg-white/80 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          
          {/* Logo + Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center shadow-md">
              <Palette className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">
                Đấu giá nghệ thuật
              </h1>
              <p className="text-xs text-gray-500">
                Nền tảng đấu giá minh bạch trên blockchain
              </p>
            </div>
          </div>

          {/* Wallet */}
          <div>
            {account ? (
              <div className="flex items-center space-x-2 bg-gray-100 px-4 py-2 rounded-full border">
                <Wallet className="w-4 h-4 text-primary-600" />
                <span className="font-mono text-sm text-gray-800">
                  {formatAddress(account)}
                </span>
              </div>
            ) : (
              <button
                onClick={onConnect}
                className="btn-primary flex items-center space-x-2"
              >
                <Wallet className="w-4 h-4" />
                <span>Kết nối ví</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
