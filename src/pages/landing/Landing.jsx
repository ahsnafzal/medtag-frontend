import React from "react";
import Navbar from "../../components/shared/Navbar";
import Footer from "../../components/shared/Footer";
import { Link } from "react-router-dom";
import { GiHeartPlus } from "react-icons/gi";
import { MdOutlineLockClock, MdInfo } from "react-icons/md";
import { FaPlay } from "react-icons/fa";

// Data for Features
const features = [
  {
    icon: <GiHeartPlus />,
    title: "Accuracy Matters",
    description:
      "Doctors often lack your full history. We ensure your data is accurate, complete, and ready when it matters most.",
  },
  {
    icon: <MdOutlineLockClock />,
    title: "Seamless Transfer",
    description:
      "Referrals and travel often mean lost data. MedTag ensures your information travels securely with you.",
  },
  {
    icon: <MdInfo />,
    title: "Stay in Control",
    description:
      "You own your documentation. Get constant updates, analysis, and full control at your fingertips.",
  },
];

// Data for Steps
const stepsData = [
  {
    id: 1,
    title: "Upload Reports",
    text: "Users take an at-home consultation and share medical history reports for AI-driven analysis.",
  },
  {
    id: 2,
    title: "AI Analysis",
    text: "Data is sent to our machine learning system for personalized risk assessment and tagging.",
  },
  {
    id: 3,
    title: "Secure Storage",
    text: "HIPAA-Compliant cloud storage ensures all your medical records remain safe and private.",
  },
  {
    id: 4,
    title: "Apple Wallet",
    text: "Add your MedTag card to Apple Wallet for instant access during emergencies.",
  },
  {
    id: 5,
    title: "Share Data",
    text: "Seamlessly share specific records with medical professionals via QR or secure link.",
  },
];

function Landing() {
  return (
    <div className="font-sans text-gray-800">
      
      {/* --- HERO SECTION --- */}
      <div className="relative min-h-screen flex flex-col bg-gradient-to-b from-[#6ee773] via-[#e8fce9] to-white overflow-hidden">
        <Navbar />

        {/* Hero Content */}
        <div className="flex-grow flex flex-col items-center justify-center px-4 sm:px-6 pt-10 pb-20 z-10">
          
          {/* Badge */}
          <div className="mb-6 px-4 py-1.5 rounded-full bg-white/40 border border-white/50 backdrop-blur-md text-[#1D5E30] text-sm font-semibold shadow-sm animate-fade-in-up">
            ✨ The Future of Medical Records
          </div>

          {/* Main Heading */}
          <div className="text-center max-w-5xl mx-auto">
            <h1 className="text-[40px] sm:text-[60px] md:text-[80px] leading-[1.1] font-[900] text-[#1a330a] tracking-tight">
              YOUR <span className="text-[#1D7D4B]">MEDICAL HISTORY</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2c5518] to-[#4caf50]">
                ONE TAP AWAY
              </span>
            </h1>
            
            <p className="text-[#315304] text-base sm:text-lg font-medium mt-6 max-w-2xl mx-auto leading-relaxed opacity-90">
              MedTag bridges the gap between patients and providers. Securely store, 
              organize, and share your health data instantly—anytime, anywhere.
            </p>
          </div>

          {/* Hero Buttons - UPDATED: Equal size, color, and animation */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            {/* Redirects to Sign Up */}
            <Link
              to="/sign-up"
              className="bg-[#1D7D4B] text-white w-full sm:w-56 py-4 rounded-full font-bold text-lg hover:bg-[#155e38] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center shadow-[#1D7D4B]/30"
            >
              Get Started Now
            </Link>
            
            {/* Redirects to Login */}
            <Link
              to="/login"
              className="bg-[#1D7D4B] text-white w-full sm:w-56 py-4 rounded-full font-bold text-lg hover:bg-[#155e38] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center shadow-[#1D7D4B]/30"
            >
              Login
            </Link>
          </div>

          {/* Video Container with "Glass" Effect */}
          <div className="mt-16 w-full max-w-5xl relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-teal-500 rounded-[2rem] blur opacity-30 group-hover:opacity-50 transition duration-1000"></div>
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white bg-black aspect-video">
              <video
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-500"
                poster="/assets/videos/video-poster.jpg"
              >
                <source src="/assets/videos/video.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              
              {/* Overlay (Optional play icon aesthetic) */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40 shadow-lg">
                    <FaPlay className="text-white ml-1 opacity-80" />
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Background Blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-0 pointer-events-none">
            <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-green-300/30 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] bg-teal-300/20 rounded-full blur-[100px]"></div>
        </div>
      </div>

      {/* --- HOW IT WORKS SECTION --- */}
      <div className="py-20 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h3 className="text-green-600 font-bold tracking-widest uppercase text-sm mb-2">
              Workflow
            </h3>
            <h2 className="text-3xl md:text-4xl font-[900] text-gray-900">
              Get Started in 5 Easy Steps
            </h2>
          </div>

          <div className="flex flex-col lg:flex-row items-center gap-12">
            
            {/* Steps Grid - Updated Colors */}
            <div className="w-full lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {stepsData.map((step, index) => (
                <div
                  key={step.id}
                  className={`p-6 rounded-2xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-green-50 border-green-200
                    ${index === 4 ? 'sm:col-span-2 sm:w-2/3 sm:mx-auto' : ''} 
                  `}
                >
                  <h4 className="text-4xl font-black text-green-200 mb-2">0{step.id}</h4>
                  <h5 className="text-lg font-bold text-gray-800 mb-2">{step.title}</h5>
                  <p className="text-sm text-gray-600 leading-relaxed">{step.text}</p>
                </div>
              ))}
            </div>

            {/* Mobile App Image */}
            <div className="w-full lg:w-1/2 flex justify-center">
              <div className="relative w-[300px] sm:w-[350px] h-[600px] bg-gray-100 rounded-[3rem] border-8 border-gray-900 shadow-2xl overflow-hidden">
                <img
                    src="/assets/images/aa.png"
                    alt="MedTag App Interface"
                    className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- WHY CHOOSE US SECTION --- */}
      <section className="py-20 bg-[#F8FFF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-[#1D7D4B] text-3xl sm:text-4xl font-[900] mb-12 text-center">
            Why Choose MedTag?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-green-50 p-8 rounded-2xl shadow-sm hover:shadow-xl border border-green-200 transition-all duration-300 group"
              >
                <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center text-[#25995C] text-3xl mb-6 group-hover:scale-110 transition-transform">
                    {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-green-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- BANNER CTA --- */}
      <div className="py-20 px-4">
        <div className="max-w-6xl mx-auto relative overflow-hidden bg-[#1D7D4B] rounded-[2.5rem] shadow-2xl text-center py-16 px-6 sm:px-12">
            
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/medical-icons.png')]"></div>
            
            <div className="relative z-10">
                <h1 className="text-3xl sm:text-5xl font-bold text-white mb-2">
                    Take Control of Your Health
                </h1>
                <h2 className="text-2xl sm:text-4xl font-bold text-green-200 mb-6">
                    Records Today!
                </h2>
                <p className="text-green-50 max-w-2xl mx-auto mb-8 text-lg">
                    Access, update, and analyze your health records anytime. 
                    Your health history, secured and simplified.
                </p>
                <Link
                    to="/sign-up"
                    className="inline-block bg-white text-[#1D7D4B] px-10 py-4 rounded-full font-bold text-lg shadow-lg hover:bg-green-50 hover:scale-105 transition-all duration-300"
                >
                    Join MedTag Free
                </Link>
            </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Landing;