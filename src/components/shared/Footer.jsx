import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-white to-green-100 text-gray-800 py-20">
      <div className="px-5 flex flex-col md:flex-row justify-around items-start">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-1 text-[24px] mx-auto sm:mx-0 font-extrabold mb-0 sm:mb-6"
        >
          <img src="/assets/logo/logo.svg" alt="" />
          <h1 className="text-primary">MedTag</h1>
        </Link>

        {/* Links Sections */}
        <div className="flex flex-col items-center sm:items-start sm:grid md:grid-cols-4 gap-2 sm:gap-20 w-full md:w-auto">
          {/* Company Section */}
          <div>
            <h3 className="font-semibold mb-4">COMPANY</h3> {/* Added mb-4 for equal spacing */}
            <ul className="text-sm flex flex-row gap-2 font-medium sm:font-normal items-center sm:items-start sm:gap-0 sm:flex-col text-gray-600">
              <li>
                <Link to="/" className="footer-link-landing hover:text-primary transition-all duration-300">Home</Link>
              </li>
              <li>
                <Link to="/about" className="footer-link-landing hover:text-primary transition-all duration-300">About</Link>
              </li>
              <li>
                <Link to="/contact" className="footer-link-landing hover:text-primary transition-all duration-300">Contact</Link>
              </li>
              <li>
                <Link to="/faq" className="footer-link-landing hover:text-primary transition-all duration-300">FAQ</Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="footer-link-landing hover:text-primary transition-all duration-300">Privacy Policy</Link>
              </li>
              <li>
                <Link to="/terms-of-service" className="footer-link-landing hover:text-primary transition-all duration-300">Terms of Services</Link>
              </li>
            </ul>
          </div>

          {/* Resources Section */}
          <div>
            <h3 className="font-semibold mb-4">RESOURCES</h3> {/* Added mb-4 for equal spacing */}
            <ul className="space-y-1 text-sm text-gray-600">
              <li>
                <Link to="#" className="footer-link-landing hover:text-primary transition-all duration-300">Documentation</Link>
              </li>
              <li>
                <Link to="#" className="footer-link-landing hover:text-primary transition-all duration-300">Release Notes</Link>
              </li>
            </ul>
          </div>

          {/* Product Section */}
          <div>
            <h3 className="font-semibold mb-4">PRODUCT</h3> {/* Added mb-4 for equal spacing */}
            <ul className="space-y-1 text-sm text-gray-600">
              <li>
                <Link to="/pricing" className="footer-link-landing hover:text-primary transition-all duration-300">Pricing</Link>
              </li>
              <li>
                <Link to="/faq" className="footer-link-landing hover:text-primary transition-all duration-300">FAQs</Link>
              </li>
            </ul>
          </div>

          {/* Download Section */}
          <div className="text-center md:text-left">
            <h3 className="font-semibold mb-4">DOWNLOAD</h3> {/* Added mb-4 for equal spacing */}
            <div className="mt-2">
              <img
                src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://medtag.com"
                alt="QR Code"
                className="w-20 h-20 mx-auto md:mx-0"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;