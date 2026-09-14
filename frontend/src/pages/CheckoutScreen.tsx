import { ArrowLeft, CreditCard, ChevronRight, CheckCircle2, ShieldCheck, MapPin } from 'lucide-react';
import { CartItem, UserProfile } from '../types';
import { useState } from 'react';

interface CheckoutScreenProps {
  cartItems: CartItem[];
  userProfile: UserProfile;
  onBack: () => void;
  onOrderSuccess: () => void;
}

export default function CheckoutScreen({
  cartItems,
  userProfile,
  onBack,
  onOrderSuccess,
}: CheckoutScreenProps) {
  const [promoCode, setPromoCode] = useState('');
  const [isPromoApplied, setIsPromoApplied] = useState(true); // Default applied for demo look
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [showPaymentSelector, setShowPaymentSelector] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);

  // Math Calculations for Checkout Screen
  const selectedItems = cartItems.filter((item) => item.selected);
  const totalQty = selectedItems.reduce((acc, item) => acc + item.quantity, 0);

  // Base items totals matching the screenshot look:
  // e.g. quantity 1 item: 890.000 đ with 370.000 đ discount -> 520.000 đ
  const baseOriginalPrice = selectedItems.reduce((acc, item) => acc + item.originalPrice * item.quantity, 0);
  const baseCurrentPrice = selectedItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // Calculate customized coupon if applied:
  const directDiscount = isPromoApplied ? (baseOriginalPrice - baseCurrentPrice) : 0;
  const subtotal = isPromoApplied ? baseCurrentPrice : baseOriginalPrice;

  const paymentMethods = [
    { id: 'momo', name: 'Ví MoMo', desc: 'Nhận thêm voucher 10.000đ' },
    { id: 'cod', name: 'Thanh toán khi nhận hàng (COD)', desc: 'Thanh toán bằng tiền mặt' },
    { id: 'bank', name: 'Chuyển khoản ngân hàng', desc: 'Quét mã QR cực nhanh' },
    { id: 'card', name: 'Thẻ tín dụng / Ghi nợ', desc: 'Visa, Mastercard, JCB' },
  ];

  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
      .format(value)
      .replace('₫', 'đ');
  };

  const handleApplyPromo = () => {
    if (!promoCode.trim()) {
      alert('Vui lòng nhập mã giảm giá');
      return;
    }
    setIsPromoApplied(true);
    alert('Đã áp dụng mã giảm giá thành công!');
  };

  const handleCheckoutSubmit = () => {
    if (!termsAccepted) {
      alert('Bạn cần đồng ý với điều khoản sử dụng của TechShop để tiếp tục.');
      return;
    }
    onOrderSuccess();
  };

  return (
    <div className="max-w-[640px] mx-auto">
      {/* Top Navigation Anchor within component */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-xl hover:bg-zinc-950/5 transition-all active:scale-95 cursor-pointer text-zinc-900"
          title="Quay lại giỏ hàng"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-zinc-950">Thanh toán</h1>
      </div>

      {/* Step Progress tabs */}
      <div className="flex mb-8 border-b border-stone-200/50">
        <button
          onClick={onBack}
          className="flex-1 text-center pb-3 text-stone-400 font-medium text-sm hover:text-zinc-900 transition-colors cursor-pointer"
        >
          1. THÔNG TIN
        </button>
        <div className="flex-1 text-center pb-3 border-b-2 border-red-600">
          <span className="font-bold text-red-600 text-sm tracking-wider uppercase">
            2. THANH TOÁN
          </span>
        </div>
      </div>

      {/* Order Summary Card */}
      <section className="bg-white rounded-3xl p-6 border border-zinc-200/60 shadow-sm mb-8 space-y-6">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Nhập mã giảm giá (chỉ áp dụng 1 lần)"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            className="flex-1 border border-stone-300 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 outline-none transition-all"
          />
          <button
            onClick={handleApplyPromo}
            className="bg-stone-100 hover:bg-stone-200 border border-stone-300 text-zinc-900 px-6 py-2 rounded-xl font-bold text-sm transition-colors cursor-pointer"
          >
            Áp dụng
          </button>
        </div>

        <div className="space-y-4 text-sm text-zinc-900">
          <div className="flex justify-between items-center">
            <span className="text-stone-500">Số lượng sản phẩm</span>
            <span className="font-bold">{String(totalQty).padStart(2, '0')}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-stone-500">Tổng tiền hàng</span>
            <span className="font-bold">{formatVND(baseOriginalPrice)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-stone-500">Phí vận chuyển</span>
            <span className="font-bold text-amber-600">Miễn phí</span>
          </div>
          {isPromoApplied && (
            <div className="flex justify-between items-center pt-2 border-t border-stone-100">
              <span className="text-stone-500">Giảm giá trực tiếp</span>
              <span className="font-bold text-red-600">-{formatVND(directDiscount)}</span>
            </div>
          )}

          <div className="pt-4 border-t border-stone-100">
            <div className="flex justify-between items-end">
              <div>
                <p className="font-bold text-lg text-zinc-900">Tổng tiền</p>
                <p className="text-[10px] text-stone-400 italic">Đã gồm VAT và được làm tròn</p>
              </div>
              <span className="font-black text-xl text-red-600">{formatVND(subtotal)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Selection */}
      <section className="mb-8">
        <h2 className="text-xs font-bold text-stone-400 uppercase mb-3 px-2 tracking-wider">
          THÔNG TIN THANH TOÁN
        </h2>
        <div className="space-y-3">
          <button
            onClick={() => setShowPaymentSelector(!showPaymentSelector)}
            className="w-full bg-white border border-stone-200 hover:border-amber-400 rounded-3xl p-5 flex items-center justify-between transition-all group cursor-pointer text-left shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700">
                <CreditCard className="w-6 h-6 fill-amber-100" />
              </div>
              <div>
                <p className="font-bold text-red-600">
                  {selectedPayment
                    ? paymentMethods.find((m) => m.id === selectedPayment)?.name
                    : 'Chọn phương thức thanh toán'}
                </p>
                <p className="text-xs text-stone-400">
                  {selectedPayment
                    ? paymentMethods.find((m) => m.id === selectedPayment)?.desc
                    : 'Giảm thêm tới 30.000đ'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-stone-400 group-hover:text-zinc-900 transition-colors" />
          </button>

          {/* Payment method expansion drawer */}
          {showPaymentSelector && (
            <div className="bg-stone-50 rounded-3xl p-4 border border-stone-200/60 grid grid-cols-1 gap-2 animate-fadeIn">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  onClick={() => {
                    setSelectedPayment(method.id);
                    setShowPaymentSelector(false);
                  }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    selectedPayment === method.id
                      ? 'border-zinc-950 bg-white shadow-sm font-bold'
                      : 'border-stone-200 bg-white/50 hover:bg-white'
                  }`}
                >
                  <div>
                    <p className="text-sm text-zinc-900">{method.name}</p>
                    <p className="text-xs text-stone-400">{method.desc}</p>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selectedPayment === method.id ? 'border-zinc-950' : 'border-stone-400'
                    }`}
                  >
                    {selectedPayment === method.id && (
                      <div className="w-2.5 h-2.5 rounded-full bg-zinc-900" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Delivery Information Summary */}
      <section className="mb-8">
        <h2 className="text-xs font-bold text-stone-400 uppercase mb-3 px-2 tracking-wider">
          THÔNG TIN NHẬN HÀNG
        </h2>
        <div className="bg-white border border-stone-200/60 rounded-3xl p-6 space-y-4 shadow-sm">
          <div className="flex justify-between gap-4">
            <span className="text-stone-500 text-sm w-32 shrink-0">Khách hàng</span>
            <div className="flex-1 flex items-center justify-end gap-2 text-right">
              <span className="bg-[#fdd093] text-[#785726] text-[10px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider shrink-0">
                S-NULL
              </span>
              <span className="font-bold text-zinc-900">{userProfile.name}</span>
            </div>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-stone-500 text-sm w-32 shrink-0">Số điện thoại</span>
            <span className="flex-1 text-right font-bold text-zinc-900">
              {userProfile.phone === '076*****97' ? '0766531497' : userProfile.phone}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-stone-500 text-sm w-32 shrink-0">Email</span>
            <span className="flex-1 text-right text-zinc-900 break-all">{userProfile.email}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-stone-500 text-sm w-32 shrink-0 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-stone-400" />
              Nhận hàng tại
            </span>
            <span className="flex-1 text-right text-sm text-zinc-900 leading-relaxed">
              {userProfile.phone === '076*****97' || !userProfile.email.includes('nguyen')
                ? 'Ủy Ban Nhân Dân Phường Hòa Hiệp Nam Đường Nguyễn Tất Thành, Phường Hòa Hiệp Nam, Quận Liên Chiểu, Đà Nẵng'
                : 'Đường Nguyễn Tất Thành, Phường An Khuê, Đà Nẵng'}
            </span>
          </div>
          <div className="flex justify-between gap-4 pt-4 border-t border-stone-100">
            <span className="text-stone-500 text-sm w-32 shrink-0">Người nhận</span>
            <span className="flex-1 text-right font-bold text-zinc-900">
              {userProfile.name} - {userProfile.phone === '076*****97' ? '0766531497' : '01234567890'}
            </span>
          </div>
        </div>
      </section>

      {/* Terms Agreement and Checkbox */}
      <div className="flex items-start gap-3.5 px-2 mb-16 select-none">
        <div className="pt-0.5">
          <input
            type="checkbox"
            id="terms"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="w-5 h-5 rounded text-red-600 border-stone-300 focus:ring-red-500 transition-all cursor-pointer"
          />
        </div>
        <label htmlFor="terms" className="text-stone-500 text-xs leading-relaxed cursor-pointer">
          Bằng việc Đặt hàng, bạn đồng ý với{' '}
          <a href="#" className="text-blue-600 hover:underline font-medium">
            Điều khoản sử dụng
          </a>{' '}
          của TechShop.
          <p className="mt-1.5 opacity-75">
            Với các giao dịch từ 10 triệu trở lên, TechShop xin phép kiểm tra thẻ cứng và CCCD của đúng
            chủ thẻ trước khi tiến hành giao hàng nhằm hạn chế các trường hợp gian lận.
          </p>
        </label>
      </div>

      {/* Bottom Sticky Action Bar */}
      <footer className="fixed bottom-0 left-0 w-full bg-[#FCF9F5]/90 backdrop-blur-xl border-t border-stone-200/60 shadow-2xl p-6 z-40">
        <div className="max-w-[640px] mx-auto flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <span className="font-bold text-base text-zinc-900">Tổng tiền tạm tính:</span>
            <span className="font-black text-xl text-red-600">{formatVND(subtotal)}</span>
          </div>

          <button
            onClick={handleCheckoutSubmit}
            className="w-full bg-[#CE0714] text-white py-4 rounded-2xl font-black text-lg hover:bg-red-700 active:scale-[0.98] transition-all shadow-lg shadow-red-500/10 cursor-pointer text-center"
          >
            Thanh toán
          </button>

          <div className="text-center">
            <button
              onClick={onBack}
              className="text-blue-600 font-bold text-xs hover:underline decoration-1 underline-offset-4 cursor-pointer"
            >
              Kiểm tra danh sách sản phẩm ({totalQty})
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
