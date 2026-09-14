import { X, ArrowRight, Info } from 'lucide-react';
import { UserProfile } from '../types';
import { useState, useEffect } from 'react';

interface ShippingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSave: (updatedProfile: UserProfile) => void;
}

export default function ShippingModal({ isOpen, onClose, userProfile, onSave }: ShippingModalProps) {
  const [name, setName] = useState(userProfile.name);
  const [phone, setPhone] = useState('01234567890');
  const [email, setEmail] = useState(userProfile.email);
  const [city, setCity] = useState('Đà Nẵng');
  const [ward, setWard] = useState('An Khuê');
  const [addressDetails, setAddressDetails] = useState('Đường Nguyễn Tất Thành');

  useEffect(() => {
    setName(userProfile.name);
    setEmail(userProfile.email);
    setPhone(userProfile.phone === '076*****97' ? '0766531497' : userProfile.phone);
  }, [userProfile]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) {
      alert('Vui lòng nhập đầy đủ họ tên, số điện thoại và email.');
      return;
    }

    onSave({
      ...userProfile,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      lastUpdated: new Date().toLocaleDateString('vi-VN'),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative z-10 animate-scaleIn">
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-zinc-950">Thông tin nhận hàng</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 text-stone-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Họ tên:</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm text-zinc-900 bg-white"
                placeholder="Họ và tên *"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Số điện thoại:</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm text-zinc-900 bg-white"
                placeholder="Số điện thoại *"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Email:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm text-zinc-900 bg-white"
                placeholder="Địa chỉ email *"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-400 uppercase tracking-wider">Địa chỉ nhận hàng:</label>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm bg-white appearance-none text-zinc-900 cursor-pointer"
                  >
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Quảng Nam">Quảng Nam</option>
                  </select>
                </div>

                <div className="relative">
                  <select
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm bg-white appearance-none text-zinc-900 cursor-pointer"
                  >
                    <option value="An Khuê">Phường An Khuê</option>
                    <option value="Hòa Hiệp Nam">Phường Hòa Hiệp Nam</option>
                    <option value="Hải Châu">Phường Hải Châu</option>
                    <option value="Bến Nghé">Phường Bến Nghé</option>
                  </select>
                </div>
              </div>

              <input
                type="text"
                value={addressDetails}
                onChange={(e) => setAddressDetails(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm mt-3 text-zinc-900 bg-white"
                placeholder="Tên đường/Số nhà *"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-500/10 mt-2"
            >
              Lưu thông tin
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </div>
        <div className="bg-stone-50 py-4 px-8 border-t border-stone-100">
          <p className="text-[10px] text-stone-400 text-center font-bold tracking-widest uppercase flex items-center justify-center gap-1">
            <Info className="w-3 h-3 text-stone-400" />
            ĐẢM BẢO THÔNG TIN CHÍNH XÁC ĐỂ GIAO HÀNG NHANH CHÓNG
          </p>
        </div>
      </div>
    </div>
  );
}
