/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ListingPage from './pages/ListingPage';
import DetailPage from './pages/DetailPage';
import AuthPage from './pages/AuthPage';
import ChatWidget from './components/ChatWidget';

// New pages & components (migrated from techshop)
import CartScreen from './pages/CartScreen';
import CheckoutScreen from './pages/CheckoutScreen';
import ProfileOverviewScreen from './pages/ProfileOverviewScreen';
import ProfileInfoScreen from './pages/ProfileInfoScreen';
import Sidebar from './components/Sidebar';
import ShippingModal from './components/ShippingModal';
import AddressModal from './components/AddressModal';
import PasswordModal from './components/PasswordModal';
import EditProfileModal from './components/EditProfileModal';

import { Page, CartItem, UserProfile, Address } from './types';
import { AuthProvider } from './contexts/AuthContext';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [searchText, setSearchText] =  useState('');

  // TechShop states (cart, profile, addresses, modals)
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Nguyễn Văn A',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQcWNY33QKYT8Ct8uNPZJI5OBr20MrADPzklVkuhjQx2V10tY5yhUT3_SFdYDs9U07sGA557z-znz0L52bdLSrEu4IiRkS-qD92ySTZXvbu50Rt_VAOIsBFGmSTaojzQwFKsjxYkr7HSuVSl76f2KKlJS4I_DlIb__seqIu5XvlEKdggNAxD16iAzA57APfO0W_Bhsrce1v7LG2iNNMuNdNe7v1GGw34jdGUwyifjnrNl17kcZy6EsJY8KWXmgWnFEo21qgY6K3yY',
    phone: '076*****97',
    email: 'nguyenvana@gmail.com',
    gender: 'Nam',
    birthday: '21/07/2003',
    level: 'TechClub Gold',
    totalOrders: 0,
    lastUpdated: '01/01/2027',
  });

  const [addresses, setAddresses] = useState<Address[]>([]);

  const [isShippingOpen, setIsShippingOpen] = useState(false);
  const [isAddressOpen, setIsAddressOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  useEffect(() => {
    console.log('searchText:', searchText);
  }, [searchText]);

  // Initialize some demo cart items and addresses when app mounts if empty
  useEffect(() => {
    if (cartItems.length === 0) {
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
      ]);
    }

    if (addresses.length === 0) {
      setAddresses([
        {
          id: 'addr1',
          title: 'Nhà riêng',
          receiverName: 'Nguyễn Văn A',
          phone: '0761234597',
          detailAddress: 'Ủy Ban Nhân Dân Phường Hòa Hiệp Nam Đường Nguyễn Tất Thành, Phường Hòa Hiệp Nam, Quận Liên Chiểu, Đà Nẵng',
          isDefault: true,
          type: 'home',
        },
      ]);
    }
  }, []); // run once

  const isProfileScreen = currentPage === 'profile-overview' || currentPage === 'profile-info';

  const handleOpenAddressModal = (address?: Address) => {
    setEditingAddress(address || null);
    setIsAddressOpen(true);
  };

  const handleSaveAddress = (address: Address) => {
    if (address.isDefault) {
      const resetAddresses = addresses.map((addr) => ({ ...addr, isDefault: false }));
      const exists = resetAddresses.find((addr) => addr.id === address.id);
      if (exists) {
        setAddresses(resetAddresses.map((addr) => (addr.id === address.id ? address : addr)));
      } else {
        setAddresses([...resetAddresses, address]);
      }
    } else {
      const exists = addresses.find((addr) => addr.id === address.id);
      if (exists) {
        setAddresses(addresses.map((addr) => (addr.id === address.id ? address : addr)));
      } else {
        const isFirst = addresses.length === 0;
        setAddresses([...addresses, { ...address, isDefault: isFirst }]);
      }
    }
  };

  const handleOrderSuccess = () => {
    setCartItems(cartItems.filter((i) => !i.selected));
    setUserProfile({ ...userProfile, totalOrders: userProfile.totalOrders + 1 });
    setCurrentPage('profile-overview');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            setPage={setCurrentPage}
            setProductId={setSelectedProductId}
            setCategoryId={setSelectedCategoryId}
            setBrandId={setSelectedBrandId}
          />
        );
      case 'listing':
        return (
          <ListingPage
            setPage={setCurrentPage}
            setProductId={setSelectedProductId}
            setCategoryId={setSelectedCategoryId}
            categoryId={selectedCategoryId}
            brandId={selectedBrandId}
            setBrandId={setSelectedBrandId}
            searchText={searchText}
          />
        );
      case 'detail':
        return <DetailPage productId={selectedProductId} categoryId={selectedCategoryId} setPage={setCurrentPage} setProductId={setSelectedProductId} setCategoryId={setSelectedCategoryId}/>;
      case 'auth':
        return <AuthPage setPage={setCurrentPage} />;

      // New pages from TechShop
      case 'cart':
        return (
          <CartScreen
            cartItems={cartItems}
            setCartItems={setCartItems}
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            onCheckout={() => setCurrentPage('checkout')}
            openShippingModal={() => setIsShippingOpen(true)}
          />
        );
      case 'checkout':
        return (
          <CheckoutScreen
            cartItems={cartItems}
            userProfile={userProfile}
            onBack={() => setCurrentPage('cart')}
            onOrderSuccess={handleOrderSuccess}
          />
        );
      case 'profile-overview':
      case 'profile-info':
        return (
          <div className="flex flex-col lg:flex-row gap-8">
            <Sidebar
              currentScreen={currentPage as any}
              setCurrentScreen={(screen) => setCurrentPage(screen as Page)}
              membershipLevel={userProfile.level}
              setMembershipLevel={(level) => setUserProfile({ ...userProfile, level })}
            />
            <div className="flex-1">
              {currentPage === 'profile-overview' && (
                <ProfileOverviewScreen
                  userProfile={userProfile}
                  setUserProfile={setUserProfile}
                  onGoToShopping={() => setCurrentPage('cart')}
                  onGoToPersonalInfo={() => setCurrentPage('profile-info')}
                />
              )}
              {currentPage === 'profile-info' && (
                <ProfileInfoScreen
                  userProfile={userProfile}
                  setUserProfile={setUserProfile}
                  addresses={addresses}
                  setAddresses={setAddresses}
                  onOpenAddressModal={handleOpenAddressModal}
                  onOpenPasswordModal={() => setIsPasswordOpen(true)}
                  onOpenEditProfileModal={() => setIsEditProfileOpen(true)}
                />
              )}
            </div>
          </div>
        );

      default:
        return (
          <HomePage
            setPage={setCurrentPage}
            setProductId={setSelectedProductId}
            setCategoryId={setSelectedCategoryId}
            setBrandId={setSelectedBrandId}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F5] text-zinc-900 selection:bg-[#FFD194] selection:text-zinc-900">
      <Navbar 
        currentPage={currentPage} 
        setPage={setCurrentPage} 
        setCategoryId={setSelectedCategoryId}
        setSearchText={setSearchText}
      />
      
      <main className="max-w-[1440px] mx-auto px-6 pt-28 pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage + (currentPage === 'detail' ? selectedProductId : '')}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
      <ChatWidget
        setPage={setCurrentPage}
        setProductId={setSelectedProductId}
        setCategoryId={setSelectedCategoryId}
      />

      {/* Modals */}
      <ShippingModal
        isOpen={isShippingOpen}
        onClose={() => setIsShippingOpen(false)}
        userProfile={userProfile}
        onSave={setUserProfile}
      />

      <AddressModal
        isOpen={isAddressOpen}
        onClose={() => {
          setIsAddressOpen(false);
          setEditingAddress(null);
        }}
        editingAddress={editingAddress}
        onSave={handleSaveAddress}
      />

      <PasswordModal isOpen={isPasswordOpen} onClose={() => setIsPasswordOpen(false)} />

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        userProfile={userProfile}
        onSave={setUserProfile}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />

      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
        aria-label="Notification"
      />
    </AuthProvider>
  );
}
