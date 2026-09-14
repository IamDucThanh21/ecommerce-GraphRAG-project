import { ArrowLeft, Trash2, Bolt, Info, Heart } from 'lucide-react';
import { CartItem, UserProfile } from '../types';
import { useEffect, useState } from 'react';
import { apiClient, CartSummary, CartItemDetail} from '../api/client';


interface CartScreenProps {
  cartItems: CartItem[];
  setCartItems: (items: CartItem[]) => void;
  userProfile: UserProfile;
  setUserProfile: (profile: UserProfile) => void;
  onCheckout: () => void;
  openShippingModal: () => void;
}

export default function CartScreen({cartItems, setCartItems, userProfile, setUserProfile, onCheckout, openShippingModal,}: CartScreenProps) {
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'home' | 'store'>('home');

  // Multi-item checking
  const allSelected = cartItems.length > 0 && cartItems.every((item) => item.selected);

  const toggleSelectAll = () => {
    const nextSelected = !allSelected;
    setCartItems(cartItems.map((item) => ({ ...item, selected: nextSelected })));
  };

  const toggleSelectItem = (id: string) => {
    setCartItems(
      cartItems.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  };

  const handleQtyChange = (id: string, delta: number) => {
    setCartItems(
      cartItems.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const handleDeleteItem = (id: string) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  const applyCoupon = () => {
    if (!coupon.trim()) {
      setCouponError('Vui lòng nhập mã giảm giá');
      return;
    }

    const code = coupon.trim().toUpperCase();
    if (code === 'GIAM50' || code === 'TECHSHOP' || code === 'GIAM370') {
      setAppliedCoupon(code);
      setCouponError('');
    } else {
      setCouponError('Mã giảm giá không hợp lệ');
    }
  };

  // Math Calculations
  const selectedItems = cartItems.filter((item) => item.selected);
  const totalOriginalPrice = selectedItems.reduce((acc, item) => acc + item.originalPrice * item.quantity, 0);
  const totalCurrentPrice = selectedItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const rawDiscount = totalOriginalPrice - totalCurrentPrice;

  // Add-on coupon discount
  let couponDiscount = 0;
  if (appliedCoupon === 'GIAM50') {
    couponDiscount = 50000;
  } else if (appliedCoupon === 'TECHSHOP') {
    couponDiscount = 100000;
  } else if (appliedCoupon === 'GIAM370') {
    couponDiscount = 370000;
  }

  const finalTotal = Math.max(0, totalCurrentPrice - couponDiscount);

  // Helper to format currency
  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
      .format(value)
      .replace('₫', 'đ');
  };

  const [loading, setLoading] = useState(true);

  useEffect(() => {loadCart();}, []);

  const loadCart = async () => {
    try {
      setLoading(true);
      const response = await apiClient.cartItemDetail();
      setCartItems(
        response.data.map(item => ({
            id: item.id,
            name: item.product_name,
            image: item.image_url,
            quantity: item.quantity,
            selected: item.is_selected,
            price: item.current_price,
            originalPrice: item.base_price,
            brand: "",
            specs: {
              color: item.attributes.color ?? "",
              wattage: "",
              connector: "",
              protocol: "",
            },
        }))
      );
    } finally {
          setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
      {/* Left Column: Products */}
      <div className="lg:col-span-8 space-y-8">
        <div className="space-y-6 mb-8">
          <div className="flex items-center justify-between">
            <button
              onClick={() => alert('Quay lại trang chủ cửa hàng TechShop')}
              className="p-2 -ml-2 rounded-xl hover:bg-zinc-950/5 transition-all active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 text-zinc-900" />
            </button>
            <h1 className="text-xl font-bold text-zinc-950 text-center">Giỏ hàng của bạn</h1>
            <div className="w-9" /> {/* Spacer for symmetry */}
          </div>

          <div className="flex flex-col gap-4">
            <div
              onClick={toggleSelectAll}
              className="flex items-center gap-3 px-1 cursor-pointer select-none group"
            >
              <div
                className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                  allSelected
                    ? 'border-zinc-900 bg-zinc-900'
                    : 'border-stone-400 group-hover:border-zinc-900'
                }`}
              >
                {allSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#fdd093]" />}
              </div>
              <span className="text-zinc-900 font-medium">Chọn tất cả</span>
            </div>
          </div>
        </div>

        {/* Product Item Cards */}
        {cartItems.length === 0 ? (
          <div className="bg-white border border-dashed border-stone-300 rounded-3xl p-12 text-center">
            <p className="text-stone-500 mb-4">Giỏ hàng của bạn trống rỗng.</p>
            <button
              onClick={() => {
                // Pre-fill default mock products
                setCartItems([
                  {
                    id: '1',
                    name: 'Sạc nhanh Apple 20w USB-C chính hãng Apple Việt Nam',
                    price: 520000,
                    originalPrice: 890000,
                    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDf4GIFSJz8y6Rt2OwmhVJRVMtFcgkc7Z-NDrgrwMx3vOg6lRg8iP3WQwfzLpqI3aRFlFwauQDgFQn1JRp0oob5YooIuO9pxlpdMjidhq6nsCzGlNZoTKtIFomTpyGTsNGrwnG44qf8gI1CzCWj0FyOLz9_ZijcDossxhS3shV3dwTr8CTfdFAyYFoS4VcmMi4mePRdvcY3Z9F8UaFzupr-Dq8PmjgJgQdqh_pulPOS8sxR56OtXs3EUxNo9SXDzZkND8-t0KywodI',
                    quantity: 1,
                    selected: true,
                    brand: 'Apple',
                    specs: { wattage: '20W', connector: 'Type-C', protocol: 'PD' },
                  },
                  {
                    id: '2',
                    name: 'Sạc nhanh Apple 20w USB-C chính hãng Apple Việt Nam',
                    price: 520000,
                    originalPrice: 890000,
                    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDf4GIFSJz8y6Rt2OwmhVJRVMtFcgkc7Z-NDrgrwMx3vOg6lRg8iP3WQwfzLpqI3aRFlFwauQDgFQn1JRp0oob5YooIuO9pxlpdMjidhq6nsCzGlNZoTKtIFomTpyGTsNGrwnG44qf8gI1CzCWj0FyOLz9_ZijcDossxhS3shV3dwTr8CTfdFAyYFoS4VcmMi4mePRdvcY3Z9F8UaFzupr-Dq8PmjgJgQdqh_pulPOS8sxR56OtXs3EUxNo9SXDzZkND8-t0KywodI',
                    quantity: 1,
                    selected: true,
                    brand: 'Apple',
                    specs: { wattage: '20W', connector: 'Type-C', protocol: 'PD' },
                  },
                  {
                    id: '3',
                    name: 'Sạc nhanh Apple 20w USB-C chính hãng Apple Việt Nam',
                    price: 520000,
                    originalPrice: 890000,
                    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDf4GIFSJz8y6Rt2OwmhVJRVMtFcgkc7Z-NDrgrwMx3vOg6lRg8iP3WQwfzLpqI3aRFlFwauQDgFQn1JRp0oob5YooIuO9pxlpdMjidhq6nsCzGlNZoTKtIFomTpyGTsNGrwnG44qf8gI1CzCWj0FyOLz9_ZijcDossxhS3shV3dwTr8CTfdFAyYFoS4VcmMi4mePRdvcY3Z9F8UaFzupr-Dq8PmjgJgQdqh_pulPOS8sxR56OtXs3EUxNo9SXDzZkND8-t0KywodI',
                    quantity: 1,
                    selected: true,
                    brand: 'Apple',
                    specs: { wattage: '20W', connector: 'Type-C', protocol: 'PD' },
                  },
                ]);
              }}
              className="px-6 py-3 bg-zinc-950 text-[#fdd093] rounded-2xl font-bold cursor-pointer"
            >
              Phục hồi sản phẩm mẫu
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-5 border border-zinc-200/60 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Selection Circle */}
                  <div
                    onClick={() => toggleSelectItem(item.id)}
                    className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center cursor-pointer transition-all ${
                      item.selected
                        ? 'border-zinc-900 bg-zinc-900'
                        : 'border-stone-400 hover:border-zinc-900'
                    }`}
                  >
                    {item.selected && <span className="w-2.5 h-2.5 rounded-full bg-[#fdd093]" />}
                  </div>

                  {/* Image Cluster & Specs */}
                  <div className="flex gap-4 items-center flex-shrink-0">
                    <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center p-2 border border-stone-100 shadow-inner">
                      <img
                        alt={item.name}
                        className="object-contain w-full h-full"
                        src={item.image}
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Spec Tags Column */}
                    <div className="flex flex-col gap-1.5 select-none">
                      <div className="text-[10px] font-black text-stone-400 uppercase tracking-wider text-center">
                        {item.brand}
                      </div>

                      {item.specs.wattage && (
                        <div className="w-8 h-8 rounded-full bg-stone-100 flex flex-col items-center justify-center border border-stone-200/30">
                          <Bolt className="w-3 h-3 text-stone-600 mb-0.5" />
                          <span className="text-[7px] font-black leading-none">{item.specs.wattage}</span>
                        </div>
                      )}

                      {item.specs.connector && (
                        <div className="w-8 h-8 rounded-full bg-stone-100 flex flex-col items-center justify-center border border-stone-200/30">
                          <div className="w-3 h-0.5 bg-zinc-500 rounded-full mb-0.5" />
                          <span className="text-[7px] font-black leading-none">{item.specs.connector}</span>
                        </div>
                      )}

                      {item.specs.protocol && (
                        <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center border border-stone-200/30">
                          <div className="bg-black text-white rounded-full w-6 h-6 flex items-center justify-center">
                            <span className="text-[7px] font-black">{item.specs.protocol}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Title & Price */}
                  <div className="flex-1 min-w-0 py-2">
                    <h3 className="font-semibold text-base leading-snug text-zinc-900 mb-2 hover:text-stone-700 transition-colors">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-red-600 font-bold text-lg">{formatVND(item.price)}</span>
                      <span className="text-stone-400 line-through text-xs">
                        {formatVND(item.originalPrice)}
                      </span>
                    </div>
                  </div>

                  {/* Actions (Delete & Qty) */}
                  <div className="flex sm:flex-col items-end justify-between sm:h-24 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-stone-400 hover:text-red-600 transition-colors p-2 rounded-lg hover:bg-stone-50 cursor-pointer"
                      title="Xóa sản phẩm"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>

                    <div className="flex items-center bg-stone-100 rounded-xl p-1 border border-stone-200/30">
                      <button
                        onClick={() => handleQtyChange(item.id, -1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-stone-200/60 rounded-lg transition-colors font-bold text-zinc-700 cursor-pointer text-lg"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-bold text-sm text-zinc-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQtyChange(item.id, 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-stone-200/60 rounded-lg transition-colors font-bold text-zinc-700 cursor-pointer text-lg"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-stone-500 text-sm px-4">
          Tất cả các mặt hàng trong giỏ hàng phải thuộc đối tượng trả góp
        </p>

        {/* Favorites Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950 mb-6 flex items-center gap-2">
            <Heart className="w-6 h-6 text-red-500 shrink-0" />
            Sản phẩm yêu thích
          </h2>
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 flex items-start gap-4">
            <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-zinc-800 font-medium italic">
              Bạn không có sản phẩm nào trong danh sách yêu thích.
            </p>
          </div>
        </div>
      </div>

      {/* Right Column: Order Summary Details */}
      <div className="lg:col-span-4">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-200/60 lg:sticky lg:top-28 space-y-6">
          <h2 className="text-2xl font-bold text-center text-zinc-950 py-1">Chi tiết đơn hàng</h2>

          {/* Receiving Info */}
          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-zinc-900">Thông tin nhận hàng</h3>
              <button
                onClick={openShippingModal}
                className="text-red-600 text-sm font-bold hover:underline cursor-pointer"
              >
                Chỉnh sửa
              </button>
            </div>

            <div className="space-y-2.5 text-sm leading-relaxed">
              <div className="flex justify-between gap-4">
                <span className="text-stone-500 shrink-0">
                  Tên người nhận: <span className="text-red-500">*</span>
                </span>
                <span className="font-semibold text-zinc-900 text-right">{userProfile.name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-stone-500 shrink-0">
                  Địa chỉ: <span className="text-red-500">*</span>
                </span>
                <span className="font-semibold text-zinc-900 text-right max-w-[180px] break-words">
                  {userProfile.phone === '076*****97' || !userProfile.email.includes('nguyen')
                    ? 'Ủy Ban Nhân Dân Phường Hòa Hiệp Nam Đường Nguyễn Tất Thành, Phường Hòa Hiệp Nam, Quận Liên Chiểu, Đà Nẵng'
                    : 'Đường Nguyễn Tất Thành, Phường An Khuê, Đà Nẵng'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-stone-500 shrink-0">
                  Số điện thoại: <span className="text-red-500">*</span>
                </span>
                <span className="font-semibold text-zinc-900 text-right">
                  {userProfile.phone === '076*****97' ? '0766531497' : '01234567890'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-stone-500 shrink-0">
                  Email: <span className="text-red-500">*</span>
                </span>
                <span className="font-semibold text-zinc-900 text-right break-all">{userProfile.email}</span>
              </div>
            </div>
          </div>

          <div className="h-px bg-zinc-200" />

          {/* Checkout Totals & Methods */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-zinc-900">Tóm tắt đơn hàng</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Tổng giá niêm yết:</span>
                <span className="font-semibold text-zinc-900">{formatVND(totalOriginalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Giảm giá:</span>
                <span className="text-red-600 font-semibold">-{formatVND(rawDiscount)}</span>
              </div>
            </div>

            {/* Promo Code Input */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Mã giảm giá
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => {
                    setCoupon(e.target.value);
                    setCouponError('');
                  }}
                  className="flex-1 bg-white border border-stone-300 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-stone-900 focus:border-stone-900 outline-none transition-all"
                  placeholder="Vui lòng nhập mã giảm giá"
                />
                <button
                  onClick={applyCoupon}
                  className="bg-stone-100 hover:bg-stone-200 border border-stone-300 text-zinc-900 px-4 py-2 rounded-xl font-bold text-sm transition-colors cursor-pointer"
                >
                  Áp dụng
                </button>
              </div>
              {couponError && <p className="text-xs text-red-600 font-medium">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-xs text-green-600 font-bold flex items-center gap-1">
                  ✓ Đã áp dụng mã {appliedCoupon} (-{formatVND(couponDiscount)})
                </p>
              )}
              <p className="text-[10px] text-stone-400 italic">
                *Thử mã <strong className="text-stone-600">GIAM370</strong> để có tổng hóa đơn đúng như ảnh mẫu (giảm 370.000đ).
              </p>
            </div>

            {/* Delivery Method Selector */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Hình thức nhận hàng:
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label
                  onClick={() => setDeliveryMethod('home')}
                  className={`flex items-center gap-2.5 p-3 border rounded-xl cursor-pointer select-none transition-all ${
                    deliveryMethod === 'home'
                      ? 'border-zinc-900 bg-zinc-900/5 ring-1 ring-zinc-900'
                      : 'border-stone-200 hover:border-stone-400'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      deliveryMethod === 'home' ? 'border-zinc-900' : 'border-stone-400'
                    }`}
                  >
                    {deliveryMethod === 'home' && <div className="w-2 h-2 rounded-full bg-zinc-900" />}
                  </div>
                  <span className="text-xs font-bold text-zinc-900">Nhận tại nhà</span>
                </label>

                <label
                  onClick={() => setDeliveryMethod('store')}
                  className={`flex items-center gap-2.5 p-3 border rounded-xl cursor-pointer select-none transition-all ${
                    deliveryMethod === 'store'
                      ? 'border-zinc-900 bg-zinc-900/5 ring-1 ring-zinc-900'
                      : 'border-stone-200 hover:border-stone-400'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      deliveryMethod === 'store' ? 'border-zinc-900' : 'border-stone-400'
                    }`}
                  >
                    {deliveryMethod === 'store' && <div className="w-2 h-2 rounded-full bg-zinc-900" />}
                  </div>
                  <span className="text-xs font-bold text-zinc-900">Nhận tại cửa hàng</span>
                </label>
              </div>
            </div>
          </div>

          <div className="h-px bg-zinc-200" />

          {/* Delivery Pricing */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-500">Phí vận chuyển</span>
              <span className="text-emerald-600 font-semibold">Miễn phí</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Mã ưu đãi:</span>
              <span className="font-semibold text-zinc-900">
                {appliedCoupon ? `-${formatVND(couponDiscount)}` : '0 đ'}
              </span>
            </div>
            <div className="flex flex-col gap-1 pt-2">
              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-zinc-900">Tổng giá trị đơn hàng:</span>
                <span className="text-xl font-black text-zinc-950">{formatVND(finalTotal)}</span>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => {
              if (selectedItems.length === 0) {
                alert('Vui lòng chọn ít nhất một sản phẩm để tiến hành thanh toán.');
                return;
              }
              onCheckout();
            }}
            className="w-full py-4 bg-[#CE0714] text-white rounded-2xl font-black text-xl tracking-wider hover:bg-red-700 active:scale-[0.99] transition-all shadow-md shadow-red-500/10 cursor-pointer"
          >
            THANH TOÁN
          </button>
        </div>
      </div>
    </div>
  );
}
