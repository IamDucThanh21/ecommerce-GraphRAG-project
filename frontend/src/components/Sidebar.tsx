import { LayoutDashboard, History, User, Award } from 'lucide-react';
import { AppScreen } from '../types';

interface SidebarProps {
  currentScreen: AppScreen;
  setCurrentScreen: (screen: AppScreen) => void;
  membershipLevel: string;
  setMembershipLevel: (level: string) => void;
}

export default function Sidebar({
  currentScreen,
  setCurrentScreen,
  membershipLevel,
  setMembershipLevel,
}: SidebarProps) {
  const isOverview = currentScreen === 'profile-overview';
  const isPersonalInfo = currentScreen === 'profile-info';

  const handleUpgrade = () => {
    if (membershipLevel === 'Thành viên TechSilver') {
      setMembershipLevel('TechClub Gold');
    } else {
      setMembershipLevel('Thành viên TechSilver');
    }
  };

  return (
    <aside className="w-full lg:w-64 flex flex-col gap-2 shrink-0">
      <div className="p-4 mb-4">
        <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Cài đặt tài khoản</h2>
        {isPersonalInfo && (
          <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest mt-1">
            Quản lý TechShop ID
          </p>
        )}
      </div>

      <nav className="flex flex-col gap-1.5">
        {/* Tổng quan (Overview) */}
        <button
          onClick={() => setCurrentScreen('profile-overview')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer text-left ${
            isOverview
              ? 'bg-[#fdd093] text-zinc-900 shadow-sm'
              : 'text-stone-500 hover:bg-stone-100/80 hover:translate-x-1'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 shrink-0" />
          <span>Tổng quan</span>
        </button>

        {/* Lịch sử mua hàng (Purchase History) */}
        <button
          onClick={() => {
            // Simulated toggle or notice
            alert('Lịch sử mua hàng của bạn hiện đang trống (0 đơn hàng).');
          }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-stone-500 hover:bg-stone-100/80 hover:translate-x-1 cursor-pointer text-left"
        >
          <History className="w-5 h-5 shrink-0" />
          <span>Lịch sử mua hàng</span>
        </button>

        {/* Thông tin cá nhân (Personal Info) */}
        <button
          onClick={() => setCurrentScreen('profile-info')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer text-left ${
            isPersonalInfo
              ? 'bg-[#fdd093] text-zinc-900 shadow-sm'
              : 'text-stone-500 hover:bg-stone-100/80 hover:translate-x-1'
          }`}
        >
          <User className="w-5 h-5 shrink-0" />
          <span>Thông tin cá nhân</span>
        </button>
      </nav>

      {/* Membership Status Box */}
      {membershipLevel === 'TechClub Gold' ? (
        <div className="mt-8 px-5 py-6 rounded-3xl bg-zinc-900 text-white shadow-md relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-zinc-800/50 rounded-full blur-md group-hover:scale-150 transition-transform duration-500" />
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-amber-300" />
            Thành viên
          </p>
          <p className="text-lg font-bold text-[#fdd093] mb-4">TechClub Gold</p>
          <button
            onClick={handleUpgrade}
            className="w-full py-2 bg-[#fdd093] text-zinc-900 rounded-xl text-xs font-bold uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            Đổi cấp độ
          </button>
        </div>
      ) : (
        <div className="mt-8 px-5 py-6 rounded-3xl bg-stone-100/60 border border-stone-200/50">
          <p className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Trạng thái</p>
          <p className="text-sm font-semibold text-stone-600 mb-4">{membershipLevel}</p>
          <button
            onClick={handleUpgrade}
            className="w-full py-2 bg-zinc-900 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          >
            NÂNG CẤP TECH
          </button>
        </div>
      )}
    </aside>
  );
}
