import { Eye, EyeOff, Calendar, ShoppingCart, ShieldCheck, Edit, Plus, Home, Briefcase, Trash2, Lock } from 'lucide-react';
import { UserProfile, Address } from '../types';
import { useState } from 'react';

interface ProfileInfoScreenProps {
  userProfile: UserProfile;
  setUserProfile: (profile: UserProfile) => void;
  addresses: Address[];
  setAddresses: (addresses: Address[]) => void;
  onOpenAddressModal: (address?: Address) => void;
  onOpenPasswordModal: () => void;
  onOpenEditProfileModal: () => void;
}

export default function ProfileInfoScreen({
  userProfile,
  setUserProfile,
  addresses,
  setAddresses,
  onOpenAddressModal,
  onOpenPasswordModal,
  onOpenEditProfileModal,
}: ProfileInfoScreenProps) {
  const [phoneVisible, setPhoneVisible] = useState(false);

  // Mask or reveal phone number
  const formattedPhone = phoneVisible
    ? (userProfile.phone === '076*****97' ? '0766531497' : userProfile.phone)
    : userProfile.phone;

  const handleSetDefaultAddress = (id: string) => {
    setAddresses(
      addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      }))
    );
  };

  const handleDeleteAddress = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Bạn có chắc chắn muốn xóa địa chỉ này?')) {
      setAddresses(addresses.filter((addr) => addr.id !== id));
    }
  };

  const handleUpdateClick = () => {
    alert('Thông tin cá nhân của bạn đã được cập nhật thành công!');
    setUserProfile({
      ...userProfile,
      lastUpdated: new Date().toLocaleDateString('vi-VN'),
    });
  };

  return (
    <div className="flex-1 flex flex-col gap-8 animate-fadeIn">
      {/* Top Header Card (consistent with Screen 3) */}
      <div className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-zinc-200/60 shadow-sm flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-stone-200/50">
        <div className="w-full md:w-1/2 flex items-center gap-6 pb-6 md:pb-0 md:pr-8">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-[#fdd093] bg-stone-100 overflow-hidden shadow-inner flex items-center justify-center">
              <img
                className="w-full h-full object-cover"
                src={userProfile.avatar}
                alt={userProfile.name}
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full shadow-sm border border-zinc-100 flex items-center justify-center">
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

      {/* Profile Info Section */}
      <section className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-zinc-200/60 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-lg font-bold text-zinc-950">Thông tin cá nhân</h3>
          <button
            onClick={onOpenEditProfileModal}
            className="text-[#7a5827] hover:underline flex items-center gap-1 text-sm font-bold cursor-pointer"
          >
            <Edit className="w-4 h-4" />
            Chỉnh sửa
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <p className="text-stone-400 text-xs font-bold uppercase tracking-wider w-32 shrink-0">
                Họ và tên
              </p>
              <p className="font-semibold text-zinc-900 text-right">{userProfile.name}</p>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <p className="text-stone-400 text-xs font-bold uppercase tracking-wider w-32 shrink-0">
                Giới tính
              </p>
              <p className="font-semibold text-zinc-900 text-right">{userProfile.gender}</p>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <p className="text-stone-400 text-xs font-bold uppercase tracking-wider w-32 shrink-0">
                Ngày sinh
              </p>
              <p className="font-semibold text-zinc-900 text-right font-mono">{userProfile.birthday}</p>
            </div>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <p className="text-stone-400 text-xs font-bold uppercase tracking-wider w-32 shrink-0">
                Số điện thoại
              </p>
              <p className="font-semibold text-zinc-900 text-right font-mono">
                {userProfile.phone === '076*****97' ? '0123456789' : userProfile.phone}
              </p>
            </div>
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <p className="text-stone-400 text-xs font-bold uppercase tracking-wider w-32 shrink-0">
                Email
              </p>
              <p className="font-semibold text-zinc-900 text-right break-all">{userProfile.email}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleUpdateClick}
            className="bg-[#fdd093] hover:brightness-105 active:scale-95 text-zinc-900 px-8 py-3 rounded-2xl font-bold shadow-sm transition-all cursor-pointer text-sm"
          >
            Cập nhật
          </button>
        </div>
      </section>

      {/* Address Section */}
      <section className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-zinc-200/60 shadow-sm">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-lg font-bold text-zinc-950">Địa chỉ giao hàng</h3>
          <button
            onClick={() => onOpenAddressModal()}
            className="text-[#7a5827] font-bold text-sm hover:underline cursor-pointer flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Thêm địa chỉ mới
          </button>
        </div>

        <div className="space-y-4">
          {addresses.map((address) => (
            <div
              key={address.id}
              onClick={() => handleSetDefaultAddress(address.id)}
              className={`group relative flex items-start gap-4 p-6 rounded-2xl bg-white border-2 transition-all cursor-pointer ${
                address.isDefault
                  ? 'border-[#fdd093] ring-4 ring-[#fdd093]/10 shadow-sm'
                  : 'border-stone-200/60 hover:border-stone-300'
              }`}
            >
              <div className="mt-1">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    address.isDefault ? 'border-amber-600' : 'border-stone-300'
                  }`}
                >
                  {address.isDefault && <div className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-scaleIn" />}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {address.type === 'home' ? (
                    <Home className="w-4 h-4 text-stone-400" />
                  ) : (
                    <Briefcase className="w-4 h-4 text-stone-400" />
                  )}
                  <span className="font-bold text-zinc-950 text-sm">{address.title}</span>
                  {address.isDefault && (
                    <span className="bg-[#fdd093] text-zinc-900 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider scale-95 origin-left">
                      Mặc định
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-wrap text-sm mb-1">
                  <p className="font-bold text-zinc-900">{address.receiverName}</p>
                  <span className="w-px h-3 bg-stone-300 hidden sm:inline" />
                  <p className="text-stone-600 font-mono">{address.phone}</p>
                </div>

                <p className="text-stone-500 text-sm leading-relaxed max-w-lg break-words">
                  {address.detailAddress}
                </p>
              </div>

              {/* Action buttons appear on hover of address item */}
              <div className="flex gap-1 md:opacity-0 group-hover:opacity-100 transition-opacity self-center shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenAddressModal(address);
                  }}
                  className="p-2 text-stone-400 hover:text-[#7a5827] hover:bg-[#fdd093]/10 rounded-xl transition-colors cursor-pointer"
                  title="Chỉnh sửa địa chỉ"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => handleDeleteAddress(address.id, e)}
                  className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                  title="Xóa địa chỉ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Password Section */}
      <section className="bg-white/70 backdrop-blur-md rounded-3xl p-8 border border-zinc-200/60 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2 text-zinc-950">
            <Lock className="w-5 h-5 text-stone-600" />
            Mật khẩu
          </h3>
          <p className="text-stone-400 text-xs mt-1 font-mono">
            Cập nhật lần cuối lúc: 26/11/2024 01:38
          </p>
        </div>
        <button
          onClick={onOpenPasswordModal}
          className="border-2 border-zinc-950 text-zinc-950 hover:bg-zinc-950 hover:text-white px-8 py-3 rounded-2xl font-bold transition-all active:scale-95 cursor-pointer text-sm"
        >
          Thay đổi mật khẩu
        </button>
      </section>
    </div>
  );
}
