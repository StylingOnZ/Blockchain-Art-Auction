import React from 'react';
import {
  Palette,
  Shield,
  Zap,
  TrendingUp,
  Users,
  Award,
  ArrowRight,
  Sparkles
} from 'lucide-react';

const LandingPage = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-purple-600 to-pink-500 text-white">
        <div className="absolute inset-0 bg-black opacity-10"></div>

        <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-32 text-center">
          <Sparkles className="w-12 h-12 text-yellow-300 mx-auto mb-6 animate-pulse" />

          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            Đấu Giá Nghệ Thuật Blockchain
          </h1>

          <p className="text-xl md:text-2xl mb-8 text-gray-100 max-w-3xl mx-auto">
            Đấu giá tác phẩm nghệ thuật minh bạch, an toàn và phi tập trung trên blockchain
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onGetStarted}
              className="group bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-2xl flex items-center justify-center space-x-2"
            >
              <span>Bắt đầu ngay</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() =>
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="border-2 border-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white hover:text-primary-600 transition-all"
            >
              Tìm hiểu thêm
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20">
            <Stat value="100%" label="Minh bạch" />
            <Stat value="0%" label="Phí ẩn" />
            <Stat value="24/7" label="Hoạt động" />
            <Stat value="∞" label="Khả năng" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-white">
        <SectionTitle
          title="Tại sao chọn chúng tôi?"
          subtitle="Nền tảng đấu giá nghệ thuật hiện đại ứng dụng công nghệ blockchain"
        />

        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Feature icon={<Shield />} title="An toàn tuyệt đối" desc="Smart contract đảm bảo giao dịch an toàn và minh bạch." />
          <Feature icon={<Zap />} title="Nhanh chóng" desc="Giao dịch được xử lý ngay lập tức trên blockchain." />
          <Feature icon={<TrendingUp />} title="Minh bạch" desc="Mọi giao dịch đều có thể kiểm chứng công khai." />
          <Feature icon={<Palette />} title="Đa dạng tác phẩm" desc="Hỗ trợ nhiều loại hình nghệ thuật số." />
          <Feature icon={<Users />} title="Cộng đồng" desc="Kết nối nghệ sĩ và nhà sưu tập toàn cầu." />
          <Feature icon={<Award />} title="Công bằng" desc="Không có trung gian, mọi người đều bình đẳng." />
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-100">
        <SectionTitle
          title="Cách thức hoạt động"
          subtitle="Chỉ với 3 bước đơn giản"
        />

        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-8">
          <Step number="1" title="Kết nối ví" desc="Kết nối ví MetaMask để bắt đầu." />
          <Step number="2" title="Tạo / Tham gia đấu giá" desc="Đăng bán hoặc đấu giá tác phẩm." />
          <Step number="3" title="Giao dịch" desc="Smart contract xử lý giao dịch tự động." />
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-purple-600 text-white text-center">
        <h2 className="text-4xl md:text-5xl font-bold mb-6">
          Sẵn sàng bắt đầu?
        </h2>
        <p className="text-xl mb-8">
          Tham gia cộng đồng nghệ thuật blockchain ngay hôm nay
        </p>
        <button
          onClick={onGetStarted}
          className="bg-white text-primary-600 px-10 py-5 rounded-xl font-bold text-xl hover:bg-gray-100 transition-all"
        >
          Khám phá ngay
        </button>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-8">
          <FooterCol title="Blockchain Art Auction">
            Nền tảng đấu giá nghệ thuật phi tập trung, minh bạch và an toàn.
          </FooterCol>

          <FooterCol title="Sản phẩm">
            <FooterLink text="Đấu giá" />
            <FooterLink text="Tạo đấu giá" />
            <FooterLink text="Hồ sơ cá nhân" />
          </FooterCol>

          <FooterCol title="Hỗ trợ">
            <FooterLink text="Hướng dẫn sử dụng" />
            <FooterLink text="Câu hỏi thường gặp" />
            <FooterLink text="Liên hệ" />
          </FooterCol>

          <FooterCol title="Công nghệ">
            <ul className="space-y-2 text-sm">
              <li>Blockchain Ethereum</li>
              <li>Smart Contract</li>
              <li>Lưu trữ phi tập trung</li>
              <li>Tích hợp Web3</li>
            </ul>
          </FooterCol>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm">
          © 2025 Blockchain Art Auction. Bảo lưu mọi quyền.
        </div>
      </footer>
    </div>
  );
};

/* ===== Helper Components ===== */

const Stat = ({ value, label }) => (
  <div className="text-center">
    <div className="text-4xl md:text-5xl font-bold mb-2">{value}</div>
    <div className="text-gray-200">{label}</div>
  </div>
);

const SectionTitle = ({ title, subtitle }) => (
  <div className="text-center mb-16">
    <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
      {title}
    </h2>
    <p className="text-xl text-gray-600 max-w-2xl mx-auto">{subtitle}</p>
  </div>
);

const Feature = ({ icon, title, desc }) => (
  <div className="p-8 bg-gray-50 rounded-2xl hover:shadow-xl transition">
    <div className="w-16 h-16 bg-primary-600 rounded-xl flex items-center justify-center mb-6 text-white">
      {icon}
    </div>
    <h3 className="text-2xl font-bold mb-3">{title}</h3>
    <p className="text-gray-600">{desc}</p>
  </div>
);

const Step = ({ number, title, desc }) => (
  <div className="bg-white p-8 rounded-2xl shadow-lg relative">
    <div className="absolute -top-6 left-8 w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
      {number}
    </div>
    <h3 className="text-2xl font-bold mt-6 mb-3">{title}</h3>
    <p className="text-gray-600">{desc}</p>
  </div>
);

const FooterCol = ({ title, children }) => (
  <div>
    <h4 className="text-white font-semibold mb-4">{title}</h4>
    <div className="text-sm space-y-2">{children}</div>
  </div>
);

const FooterLink = ({ text }) => (
  <a href="#" className="block hover:text-white transition-colors">
    {text}
  </a>
);

export default LandingPage;
