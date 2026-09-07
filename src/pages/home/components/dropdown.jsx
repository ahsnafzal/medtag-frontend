import React, { useState, useRef, useEffect, createContext, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// --- Sandbox Mocks (Apne local app mein inhein hata dein aur neechay diye gaye real imports ko uncomment karein) ---
const GlobalContext = createContext({
  userInfo: { first_name: 'Patient', last_name: 'Name', email: 'patient@example.com', user_type: 'patient' },
  setUserInfo: () => {}
});
const removeAccessToken = () => console.log('Access token hata diya gaya');
const removeRefreshToken = () => console.log('Refresh token hata diya gaya');

// --- Real Imports (Apne local app mein inhein zaroor uncomment karein) ---
// import { PiUserCircle, PiSignOut } from 'react-icons/pi';
// import GlobalContext from '../../../../context/GlobalContext';
// import { removeAccessToken, removeRefreshToken } from '../../../../storage/storage';

// Missing icons ki jagah inline SVGs (Preview ke liye)
const UserCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="10" r="3"></circle><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"></path></svg>
);
const SignOutIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
);

const Dropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  
  // Context se user info fetch kar rahe hain
  const { userInfo, setUserInfo } = useContext(GlobalContext);

  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    // Jab user dropdown ke bahar click kare toh menu band kar dein
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    removeAccessToken();
    removeRefreshToken();
    setUserInfo(null);
    navigate('/login');
  };

  // Check karein agar profile picture maujood hai, warna naam ka pehla harf use karein
  const avatarUrl = userInfo?.profile_pic ? `${BASE_URL}${userInfo.profile_pic}` : null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 focus:outline-none transition-transform hover:scale-105"
      >
        <div className="w-11 h-11 bg-[#1D7D4B] text-white rounded-full flex items-center justify-center font-bold text-lg shadow-md overflow-hidden border-2 border-white">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            userInfo?.first_name?.charAt(0) || "U"
          )}
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-48 bg-white rounded-2xl shadow-xl py-2 border border-gray-100 z-50 animate-fade-in-up origin-top-right overflow-hidden">
          
          <div className="py-1">
            <Link 
              to="/profile" 
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-[#1D7D4B]/10 hover:text-[#1D7D4B] transition-colors font-medium"
            >
              <UserCircleIcon />
              My Profile
            </Link>
          </div>
          
          <div className="border-t border-gray-50 py-1">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left font-medium"
            >
              <SignOutIcon />
              Log Out
            </button>
          </div>
          
        </div>
      )}
    </div>
  );
};

export default Dropdown;