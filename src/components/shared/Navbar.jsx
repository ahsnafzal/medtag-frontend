import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RxHamburgerMenu, RxCross2 } from "react-icons/rx";

function Navbar() {
  const Navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);

  // Removed "Home" from the list
  const navOptions = [
    { name: "About", link: "/about" },
    { name: "Contact", link: "/contact" },
  ];

  return (
    <nav className="w-full py-6 px-6 sm:px-12 flex items-center justify-between z-50 bg-transparent">
      
      {/* --- LOGO --- */}
      <Link
        to="/"
        className="flex items-center gap-2 text-2xl font-extrabold group"
      >
        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300">
           {/* Ensure your logo svg is sized correctly inside this container */}
           <img src="/assets/logo/logo.svg" alt="MedTag Logo" className="w-6 h-6" />
        </div>
        <h1 className="text-[#1D7D4B] tracking-tight">MedTag</h1>
      </Link>

      {/* --- DESKTOP NAVIGATION --- */}
      <div className="hidden sm:flex items-center gap-8 bg-white/40 px-8 py-3 rounded-full backdrop-blur-md border border-white/50 shadow-sm">
        {navOptions.map((option) => (
          <Link
            key={option.name}
            to={option.link}
            className="text-[#1a330a] font-semibold text-sm hover:text-[#1D7D4B] transition-colors duration-300 relative group"
          >
            {option.name}
            {/* Hover Underline Effect */}
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#1D7D4B] transition-all duration-300 group-hover:w-full"></span>
          </Link>
        ))}
      </div>

      {/* --- MOBILE MENU TOGGLE --- */}
      <div className="sm:hidden relative z-50">
        <button
          onClick={toggleDropdown}
          className="p-2 rounded-lg bg-white/50 backdrop-blur-md text-[#1D7D4B] hover:bg-white transition-colors shadow-sm"
        >
          {isOpen ? <RxCross2 size={24} /> : <RxHamburgerMenu size={24} />}
        </button>

        {/* --- MOBILE DROPDOWN --- */}
        {isOpen && (
          <div className="absolute top-12 right-0 w-[280px] bg-white rounded-2xl shadow-2xl p-4 border border-green-100 animate-fade-in-up origin-top-right">
            <div className="flex flex-col gap-2">
              {/* Navigation Links */}
              {navOptions.map((option) => (
                <Link
                  key={option.name}
                  to={option.link}
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-3 rounded-xl text-gray-700 font-semibold hover:bg-green-50 hover:text-[#1D7D4B] transition-all"
                >
                  {option.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;