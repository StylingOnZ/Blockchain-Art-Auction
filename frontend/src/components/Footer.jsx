import React from 'react';
import {
  Palette,
  Github,
  Twitter,
  Mail,
  Heart,
  ExternalLink,
  Shield,
  Zap,
  Users
} from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white mt-16">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* About */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Palette className="w-8 h-8 text-primary-400" />
              <h3 className="text-xl font-bold">Art Auction</h3>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Nền tảng đấu giá tranh nghệ thuật số minh bạch trên blockchain.
              Mua bán tranh an toàn, công khai và không thể gian lận.
            </p>
            <div className="flex space-x-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gray-800 hover:bg-gray-700 p-2 rounded-full transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gray-800 hover:bg-gray-700 p-2 rounded-full transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="mailto:contact@artauction.com"
                className="bg-gray-800 hover:bg-gray-700 p-2 rounded-full transition-colors"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Liên kết nhanh</h4>
            <ul className="space-y-2">
              <li><a href="#auctions" className="text-gray-400 hover:text-white">Đấu giá</a></li>
              <li><a href="#create" className="text-gray-400 hover:text-white">Tạo đấu giá</a></li>
              <li><a href="#how-it-works" className="text-gray-400 hover:text-white">Cách hoạt động</a></li>
              <li><a href="#faq" className="text-gray-400 hover:text-white">Câu hỏi thường gặp</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Tài nguyên</h4>
            <ul className="space-y-2">
              <li>
                <a href="https://docs.soliditylang.org/" target="_blank" rel="noopener noreferrer"
                   className="text-gray-400 hover:text-white flex items-center space-x-2">
                  <span>Tài liệu Solidity</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://hardhat.org/" target="_blank" rel="noopener noreferrer"
                   className="text-gray-400 hover:text-white flex items-center space-x-2">
                  <span>Hardhat</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://docs.ethers.org/" target="_blank" rel="noopener noreferrer"
                   className="text-gray-400 hover:text-white flex items-center space-x-2">
                  <span>Ethers.js</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://metamask.io/" target="_blank" rel="noopener noreferrer"
                   className="text-gray-400 hover:text-white flex items-center space-x-2">
                  <span>MetaMask</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Tính năng</h4>
            <ul className="space-y-3">
              <li className="flex space-x-2">
                <Shield className="w-5 h-5 text-green-400 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Bảo mật</p>
                  <p className="text-xs text-gray-400">Smart contract an toàn</p>
                </div>
              </li>
              <li className="flex space-x-2">
                <Zap className="w-5 h-5 text-yellow-400 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Nhanh chóng</p>
                  <p className="text-xs text-gray-400">Giao dịch tức thì</p>
                </div>
              </li>
              <li className="flex space-x-2">
                <Users className="w-5 h-5 text-blue-400 mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Minh bạch</p>
                  <p className="text-xs text-gray-400">Công khai trên blockchain</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-12 pt-8 border-t border-gray-700">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div><p className="text-3xl font-bold text-primary-400">100%</p><p className="text-sm text-gray-400">Minh bạch</p></div>
            <div><p className="text-3xl font-bold text-primary-400">24/7</p><p className="text-sm text-gray-400">Hoạt động</p></div>
            <div><p className="text-3xl font-bold text-primary-400">0%</p><p className="text-sm text-gray-400">Phí ẩn</p></div>
            <div><p className="text-3xl font-bold text-primary-400">∞</p><p className="text-sm text-gray-400">Khả năng</p></div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-700">
        <div className="container mx-auto px-4 py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
          <div>© {currentYear} Art Auction. Bảo lưu mọi quyền.</div>

          <div className="flex space-x-6">
            <a href="#privacy" className="hover:text-white">Chính sách bảo mật</a>
            <a href="#terms" className="hover:text-white">Điều khoản dịch vụ</a>
            <a href="#cookies" className="hover:text-white">Cookies</a>
          </div>

          <div className="flex items-center space-x-2">
            <span>Được tạo với</span>
            <Heart className="w-4 h-4 text-red-500 fill-current" />
            <span>cho mục đích học blockchain</span>
          </div>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="bg-gray-950 py-3">
        <div className="container mx-auto px-4 flex flex-wrap justify-center gap-4 text-xs text-gray-500">
          <span>Solidity</span>
          <span>React</span>
          <span>Node.js</span>
          <span>Hardhat</span>
          <span>TailwindCSS</span>
          <span>Ethers.js</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
