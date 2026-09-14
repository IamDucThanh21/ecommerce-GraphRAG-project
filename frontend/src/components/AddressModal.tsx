import { X, Info } from 'lucide-react';
import { Address } from '../types';
import { useState, useEffect } from 'react';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: Address) => void;
  editingAddress: Address | null;
}

export default function AddressModal({ isOpen, onClose, onSave, editingAddress }: AddressModalProps) {
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [ward, setWard] = useState('');
  const [detailAddress, setDetailAddress] = useState('');
  const [title, setTitle] = useState('');
  const [receiverName, setReceiverName] = useState('Nguyễn Văn A');
  const [phone, setPhone] = useState('0761234597');
  const [type, setType] = useState<'home' | 'company' | 'office'>('home');
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    if (editingAddress) {
      setTitle(editingAddress.title);
      setReceiverName(editingAddress.receiverName);
      setPhone(editingAddress.phone);
      setDetailAddress(editingAddress.detailAddress);
      setType(editingAddress.type);
      setIsDefault(editingAddress.isDefault);
    } else {
      // Clear fields for new item
      setTitle('');
      setReceiverName('Nguyễn Văn A');
      setPhone('0761234597');
      setDetailAddress('');
      setType('home');
      setIsDefault(false);
      setCity('Đà Nẵng');
      setDistrict('Liên Chiểu');
      setWard('Hòa Hiệp Nam');
    }
  }, [editingAddress, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Vui lòng nhập tên gợi nhớ (Ví dụ: Nhà riêng, Công ty)');
      return;
    }
    if (!detailAddress.trim()) {
      alert('Vui lòng nhập địa chỉ cụ thể');
      return;
    }

    onSave({
      id: editingAddress?.id || Math.random().toString(36).substring(2, 9),
      title: title.trim(),
      receiverName: receiverName.trim(),
      phone: phone.trim(),
      detailAddress: detailAddress.trim(),
      type,
      isDefault,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative z-10 animate-scaleIn">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <h3 className="font-bold text-lg text-zinc-950">
            {editingAddress ? 'Chỉnh sửa địa chỉ' : 'Thêm địa chỉ'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-stone-400" />
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h4 className="font-bold text-zinc-900 mb-4 text-sm uppercase tracking-wider text-stone-400">
              Địa chỉ nhận hàng
            </h4>
            <div className="space-y-4">
              {/* Receiver Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Họ tên người nhận</label>
                  <input
                    type="text"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    className="w-full border border-stone-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white"
                    placeholder="Họ tên người nhận"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Số điện thoại</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-stone-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white"
                    placeholder="Số điện thoại"
                    required
                  />
                </div>
              </div>

              {/* Tỉnh/Thành phố */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Tỉnh/Thành phố</label>
                <div className="relative">
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 text-sm appearance-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-zinc-900 cursor-pointer"
                  >
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Quảng Nam">Quảng Nam</option>
                  </select>
                </div>
              </div>

              {/* Quận/Huyện */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Quận/Huyện</label>
                <div className="relative">
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 text-sm appearance-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-zinc-900 cursor-pointer"
                  >
                    <option value="Liên Chiểu">Quận Liên Chiểu</option>
                    <option value="Hải Châu">Quận Hải Châu</option>
                    <option value="Thanh Khê">Quận Thanh Khê</option>
                    <option value="Hội An">Thành phố Hội An</option>
                  </select>
                </div>
              </div>

              {/* Phường/Xã */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Phường/Xã</label>
                <div className="relative">
                  <select
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 text-sm appearance-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-zinc-900 cursor-pointer"
                  >
                    <option value="Hòa Hiệp Nam">Phường Hòa Hiệp Nam</option>
                    <option value="An Khuê">Phường An Khuê</option>
                    <option value="Hải Châu I">Phường Hải Châu I</option>
                    <option value="Cẩm Châu">Phường Cẩm Châu</option>
                  </select>
                </div>
              </div>

              {/* Địa chỉ nhà */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Địa chỉ chi tiết</label>
                <textarea
                  value={detailAddress}
                  onChange={(e) => setDetailAddress(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none min-h-[80px] resize-none text-zinc-900"
                  placeholder="Nhập địa chỉ nhà, tên đường, số phòng,..."
                  required
                />
              </div>
            </div>
          </div>

          <div className="border-t border-dashed border-stone-200 pt-6">
            <div className="space-y-4">
              {/* Đặt tên gợi nhớ */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Đặt tên gợi nhớ</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-stone-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-zinc-900 bg-white"
                  placeholder="Ví dụ: Nhà riêng, Văn phòng công ty"
                  required
                />
              </div>

              {/* Loại địa chỉ */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wider">Loại địa chỉ</label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setType('home')}
                    className={`px-6 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                      type === 'home'
                        ? 'bg-zinc-900 text-white border-zinc-950'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    Nhà riêng
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('company')}
                    className={`px-6 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                      type === 'company'
                        ? 'bg-zinc-900 text-white border-zinc-950'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    Văn phòng
                  </button>
                </div>
              </div>

              {/* Mặc định toggle */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-semibold text-zinc-950">Đặt làm địa chỉ mặc định</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
                </label>
              </div>
            </div>
          </div>

          {/* Modal Footer (embedded inside body as scroll container form buttons) */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-[#CE0714] hover:bg-red-700 text-white py-4 rounded-2xl font-bold text-base transition-all shadow-lg shadow-red-500/10 cursor-pointer"
            >
              {editingAddress ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
