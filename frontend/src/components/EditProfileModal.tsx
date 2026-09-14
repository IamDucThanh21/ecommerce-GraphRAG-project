import { X, Check } from 'lucide-react';
import { UserProfile } from '../types';
import { useState, useEffect } from 'react';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSave: (updatedProfile: UserProfile) => void;
}

export default function EditProfileModal({ isOpen, onClose, userProfile, onSave }: EditProfileModalProps) {
  const [name, setName] = useState(userProfile.name);
  const [gender, setGender] = useState<'Nam' | 'Nữ' | 'Khác'>(userProfile.gender);
  const [birthday, setBirthday] = useState(userProfile.birthday);
  const [phone, setPhone] = useState(userProfile.phone);
  const [email, setEmail] = useState(userProfile.email);

  useEffect(() => {
    setName(userProfile.name);
    setGender(userProfile.gender);
    setBirthday(userProfile.birthday);
    setPhone(userProfile.phone === '076*****97' ? '0123456789' : userProfile.phone);
    setEmail(userProfile.email);
  }, [userProfile, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) {
      alert('Họ tên, Số điện thoại và Email không được để trống.');
      return;
    }

    onSave({
      ...userProfile,
      name: name.trim(),
      gender,
      birthday,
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
            <h2 className="text-xl font-bold text-zinc-950">Chỉnh sửa thông tin cá nhân</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 text-stone-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Họ và tên</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm text-zinc-900 bg-white"
                placeholder="Họ và tên *"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Giới tính</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Nam', 'Nữ', 'Khác'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 text-sm rounded-lg font-semibold border transition-all cursor-pointer ${
                      gender === g
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Ngày sinh</label>
              <input
                type="text"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm text-zinc-900 bg-white"
                placeholder="Ngày sinh (dd/mm/yyyy)"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Số điện thoại</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm text-zinc-900 bg-white"
                placeholder="Số điện thoại *"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-zinc-950 focus:border-zinc-950 outline-none text-sm text-zinc-900 bg-white"
                placeholder="Địa chỉ email *"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-zinc-950 hover:bg-zinc-800 text-white rounded-2xl font-bold text-sm transition-all cursor-pointer shadow-md mt-4 flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4 text-[#fdd093]" />
              Lưu thay đổi
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
