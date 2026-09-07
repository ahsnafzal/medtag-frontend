import React from "react";
import { Link } from "react-router-dom";
import { PiShieldCheck, PiGlobe, PiShareNetwork, PiArrowRight } from "react-icons/pi";

function About() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8fce9] via-white to-white font-sans text-gray-800 relative overflow-hidden">
      
      {/* Decorative Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-green-300/20 rounded-full blur-[100px]"></div>
          <div className="absolute top-[20%] right-[-10%] w-[400px] h-[400px] bg-blue-200/20 rounded-full blur-[100px]"></div>
      </div>

      {/* --- HEADER --- */}
      <div className="w-full px-6 py-6 flex justify-between items-center relative z-50">
        <Link to="/" className="flex items-center gap-2 group">
          <img src="/assets/logo/logo.svg" alt="Logo" className="w-8 h-8 group-hover:rotate-12 transition-transform" />
          <h1 className="text-[#1D7D4B] text-2xl font-extrabold tracking-tight">MedTag</h1>
        </Link>
        <Link
          to="/login"
          className="px-6 py-2.5 rounded-full bg-[#1D7D4B] text-white font-bold shadow-lg shadow-green-900/10 hover:bg-[#155e38] hover:-translate-y-0.5 transition-all duration-300"
        >
          Login
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* --- HERO SECTION --- */}
        <div className="text-center pt-10 pb-20 animate-fade-in-up">
            <h1 className="text-4xl sm:text-6xl font-[900] text-[#1a330a] mb-6 tracking-tight">
                About <span className="text-[#1D7D4B]">MedTag</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                We're revolutionizing how people manage and access their medical records. 
                Founded by healthcare professionals and technology experts, we're committed 
                to putting patients in control of their health data.
            </p>
        </div>

        {/* --- MISSION CARD --- */}
        <div className="max-w-5xl mx-auto bg-white rounded-[2.5rem] shadow-xl p-8 md:p-12 mb-20 relative overflow-hidden animate-fade-in-up animation-delay-200">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#1D7D4B]"></div>
            <div className="text-center">
                <h2 className="text-3xl font-[900] text-gray-900 mb-6">Our Mission</h2>
                <p className="text-lg text-gray-600 leading-relaxed">
                    To empower individuals with secure, accessible, and comprehensive control 
                    over their medical information. We believe that when patients have easy 
                    access to their health records, they can make better decisions and 
                    healthcare becomes more efficient for everyone.
                </p>
            </div>
        </div>

        {/* --- FEATURES GRID --- */}
        <div className="mb-24">
            <div className="text-center mb-12 animate-fade-in-up animation-delay-300">
                <h2 className="text-3xl font-[900] text-[#1D7D4B]">Why Choose MedTag?</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Feature 1 */}
                <div className="bg-white p-8 rounded-3xl shadow-lg border border-green-50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group animate-slide-in-up" style={{animationDelay: '0.1s'}}>
                    <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <PiShieldCheck className="text-4xl text-[#1D7D4B]" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Secure & Private</h3>
                    <p className="text-gray-600 leading-relaxed">
                        Your medical data is protected with enterprise-grade encryption and HIPAA compliance.
                    </p>
                </div>

                {/* Feature 2 */}
                <div className="bg-white p-8 rounded-3xl shadow-lg border border-green-50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group animate-slide-in-up" style={{animationDelay: '0.2s'}}>
                    <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <PiGlobe className="text-4xl text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Always Accessible</h3>
                    <p className="text-gray-600 leading-relaxed">
                        24/7 access to your medical records whenever and wherever you need them.
                    </p>
                </div>

                {/* Feature 3 */}
                <div className="bg-white p-8 rounded-3xl shadow-lg border border-green-50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group animate-slide-in-up" style={{animationDelay: '0.3s'}}>
                    <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <PiShareNetwork className="text-4xl text-purple-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Easy Sharing</h3>
                    <p className="text-gray-600 leading-relaxed">
                        Securely share your medical records with healthcare providers when needed instantly.
                    </p>
                </div>
            </div>
        </div>

        {/* --- TEAM SECTION --- */}
        <div className="mb-24 animate-fade-in">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-[900] text-[#1D7D4B] mb-4">Meet Our Team</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Healthcare experts and technology innovators working together to build a healthier future.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                    { name: "Ali Hassan", role: "Chief Medical Officer", img: "/assets/team/bhatti.jpg", color: "border-blue-200" },
                    { name: "Ahsan Afzal", role: "Head of Technology", img: "/assets/team/jtt.jpg", color: "border-green-200" },
                    { name: "Sabrina Reham", role: "Medical Director", img: "/assets/team/sab.jpeg", color: "border-purple-200" },
                    { name: "M Rayyan", role: "Product Lead", img: "/assets/team/rayyan.jpeg", color: "border-orange-200" }
                ].map((member, index) => (
                    <div key={index} className="flex flex-col items-center group">
                        <div className={`w-40 h-40 rounded-full p-2 border-4 ${member.color} bg-white shadow-xl mb-6 group-hover:scale-105 transition-transform duration-500`}>
                            <img
                                src={member.img}
                                alt={member.name}
                                className="w-full h-full object-cover rounded-full"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                            />
                            {/* Fallback avatar if image fails */}
                            <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center hidden text-4xl">
                                👤
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
                        <p className="text-[#1D7D4B] font-medium text-sm bg-green-50 px-3 py-1 rounded-full">
                            {member.role}
                        </p>
                    </div>
                ))}
            </div>
        </div>

        {/* --- CTA SECTION --- */}
        <div className="py-16 mb-20 text-center bg-[#1D7D4B] rounded-[3rem] shadow-2xl px-6 relative overflow-hidden animate-fade-in-up">
            {/* Pattern Overlay */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/medical-icons.png')]"></div>
            
            <div className="relative z-10 max-w-3xl mx-auto">
                <h2 className="text-3xl sm:text-4xl font-[900] text-white mb-6">
                    Ready to Get Started?
                </h2>
                <p className="text-lg text-green-50 mb-10">
                    Join thousands of users who trust MedTag with their medical records.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                        to="/sign-up"
                        className="px-8 py-4 bg-white text-[#1D7D4B] rounded-full font-bold text-lg hover:bg-green-50 hover:scale-105 transition-all duration-300 shadow-lg"
                    >
                        Start Free Trial
                    </Link>
                    <Link
                        to="/contact"
                        className="px-8 py-4 bg-transparent border-2 border-green-200 text-white rounded-full font-bold text-lg hover:bg-green-700/30 hover:border-white transition-all duration-300 flex items-center justify-center gap-2"
                    >
                        Contact Us <PiArrowRight />
                    </Link>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}

export default About;