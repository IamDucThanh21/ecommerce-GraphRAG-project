import { Eye, EyeOff, Calendar, ShoppingCart, ArrowUpRight, ShieldCheck, HeartOff, Ticket } from 'lucide-react';
import { UserProfile } from '../types';
import { useState } from 'react';

interface ProfileOverviewScreenProps {
  userProfile: UserProfile;
  setUserProfile: (profile: UserProfile) => void;
  onGoToShopping: () => void;
  onGoToPersonalInfo: () => void;
}

export default function ProfileOverviewScreen({
  userProfile,
  setUserProfile,
  onGoToShopping,
  onGoToPersonalInfo,
}: ProfileOverviewScreenProps) {
  const [phoneVisible, setPhoneVisible] = useState(false);

  // Mask or reveal phone number
  const formattedPhone = phoneVisible
    ? (userProfile.phone === '076*****97' ? '0766531497' : userProfile.phone)
    : userProfile.phone;

  return (
    <div className="flex-1 flex flex-col gap-8 animate-fadeIn">
      {/* Top Header Card */}
      <div className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-zinc-200/60 shadow-sm flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-stone-200/50">
        <div className="w-full md:w-1/2 flex items-center gap-6 pb-6 md:pb-0 md:pr-8">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-[#fdd093]/40 bg-stone-100 overflow-hidden shadow-inner flex items-center justify-center">
              <img
                className="w-full h-full object-cover"
                src={userProfile.avatar}
                alt={userProfile.name}
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full shadow-sm border border-stone-100 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-amber-600 fill-amber-100" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-950 leading-tight flex items-center gap-2">
              {userProfile.name}
              <span className="text-[10px] bg-stone-100 text-stone-500 font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-stone-200">
                {userProfile.level === 'TechClub Gold' ? 'Gold' : 'Silver'}
              </span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm font-medium text-stone-500 font-mono">{formattedPhone}</span>
              <button
                onClick={() => setPhoneVisible(!phoneVisible)}
                className="text-stone-400 hover:text-zinc-900 transition-colors cursor-pointer"
                title={phoneVisible ? "Ẩn số điện thoại" : "Hiển thị số điện thoại"}
              >
                {phoneVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-stone-400 mt-2.5 italic flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              Cập nhật lần cuối {userProfile.lastUpdated}
            </p>
          </div>
        </div>

        {/* Right Half: Statistics */}
        <div className="w-full md:w-1/2 flex items-center justify-between pt-6 md:pt-0 md:pl-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#fdd093]/30 flex items-center justify-center text-[#785726]">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">
                Tổng số đơn hàng đã mua
              </p>
              <p className="text-4xl font-bold text-zinc-950 leading-none mt-1">
                {userProfile.totalOrders}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders Card */}
        <div className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-zinc-200/60 shadow-sm flex flex-col min-h-[320px] hover:translate-y-[-2px] transition-all duration-300">
          <h3 className="text-lg font-bold text-zinc-950 mb-6 flex justify-between items-center">
            <span>Đơn hàng gần đây</span>
            <button
              onClick={onGoToShopping}
              className="text-xs text-amber-700 hover:underline font-bold flex items-center gap-1"
            >
              Xem tất cả <ArrowUpRight className="w-3 h-3" />
            </button>
          </h3>
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <div className="mb-6 relative">
              <div className="absolute -inset-4 bg-[#fdd093]/10 blur-xl rounded-full" />
              <ShoppingCart className="w-12 h-12 text-stone-300 relative" />
            </div>
            <p className="text-sm text-stone-500 max-w-[240px] mb-3 leading-relaxed">
              Bạn chưa có đơn hàng nào gần đây! Hãy bắt đầu mua sắm ngay nào!
            </p>
            <button
              onClick={onGoToShopping}
              className="text-sm font-bold text-[#7a5827] hover:underline underline-offset-4 decoration-2 transition-all cursor-pointer"
            >
              Mua sắm ngay
            </button>
          </div>
        </div>

        {/* Offers Card */}
        <div className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-zinc-200/60 shadow-sm flex flex-col min-h-[320px] hover:translate-y-[-2px] transition-all duration-300">
          <h3 className="text-lg font-bold text-zinc-950 mb-6 flex justify-between items-center">
            <span>Ưu đãi của bạn</span>
            <span className="text-xs text-stone-400 font-mono font-bold">0 mã khả dụng</span>
          </h3>
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <div className="mb-6 relative">
              <div className="absolute -inset-4 bg-amber-100/20 blur-xl rounded-full" />
              <Ticket className="w-12 h-12 text-stone-300 relative rotate-12" />
            </div>
            <p className="text-sm text-stone-500">Bạn chưa có ưu đãi nào</p>
          </div>
        </div>
      </div>

      {/* Bottom Section: Favorite Products */}
      <div className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-zinc-200/60 shadow-sm flex flex-col min-h-[320px] hover:translate-y-[-2px] transition-all duration-300">
        <h3 className="text-lg font-bold text-zinc-950 mb-6">Sản phẩm yêu thích</h3>
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="mb-6 relative">
            <div className="absolute -inset-4 bg-[#fdd093]/10 blur-xl rounded-full" />
            <HeartOff className="w-12 h-12 text-stone-300 relative" />
          </div>
          <p className="text-sm text-stone-500 max-w-xs mb-3 leading-relaxed">
            Bạn chưa có sản phẩm nào yêu thích! Hãy bắt đầu mua sắm ngay nào!
          </p>
          <button
            onClick={onGoToShopping}
            className="text-sm font-bold text-[#7a5827] hover:underline underline-offset-4 decoration-2 transition-all cursor-pointer"
          >
            Mua sắm ngay
          </button>
        </div>
      </div>
    </div>
  );
}
