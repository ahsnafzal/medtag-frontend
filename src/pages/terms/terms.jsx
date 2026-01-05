import React from "react";
import { Link } from "react-router-dom";
import { PiArrowLeft, PiScroll, PiShieldCheck, PiWarningCircle } from "react-icons/pi";

function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      
      {/* --- HEADER --- */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <img src="/assets/logo/logo.svg" alt="Logo" className="w-8 h-8 group-hover:rotate-12 transition-transform" />
            <h1 className="text-[#1D7D4B] text-2xl font-extrabold tracking-tight">MedTag</h1>
          </Link>
          <Link 
            to="/" 
            className="flex items-center gap-2 text-gray-500 hover:text-[#1D7D4B] font-bold transition-colors text-sm"
          >
            <PiArrowLeft /> Back to Home
          </Link>
        </div>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        
        <div className="text-center mb-12 animate-fade-in-up">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <PiScroll className="text-4xl text-[#1D7D4B]" />
            </div>
            <h1 className="text-3xl md:text-4xl font-[900] text-gray-900 mb-4">Terms of Service</h1>
            <p className="text-gray-500 text-lg">Last Updated: December 2025</p>
        </div>

        <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden animate-fade-in-up animation-delay-200">
            
            {/* Decorative Top Bar */}
            <div className="h-2 bg-[#1D7D4B] w-full"></div>

            <div className="p-8 md:p-12 space-y-10">
                
                {/* Section 1 */}
                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                        1. Introduction
                    </h2>
                    <p className="text-gray-600 leading-relaxed">
                        Welcome to MedTag. By accessing or using our website and services, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use our services. MedTag provides a platform for storing and sharing personal medical history and records.
                    </p>
                </section>

                {/* Section 2 - Medical Disclaimer (Important) */}
                <section className="bg-yellow-50 p-6 rounded-xl border border-yellow-100">
                    <h2 className="text-xl font-bold text-yellow-800 mb-3 flex items-center gap-2">
                        <PiWarningCircle className="text-2xl" /> 2. Medical Disclaimer
                    </h2>
                    <p className="text-yellow-900/80 leading-relaxed font-medium">
                        MedTag is a record-keeping tool, <strong>not a medical provider</strong>. The content on our platform is for informational purposes only and is not intended to be a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
                    </p>
                </section>

                {/* Section 3 */}
                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-3">3. User Accounts & Security</h2>
                    <ul className="list-disc pl-5 space-y-2 text-gray-600 marker:text-[#1D7D4B]">
                        <li>You must be at least 18 years old to create an account.</li>
                        <li>You are responsible for maintaining the confidentiality of your password and account details.</li>
                        <li>You agree to notify us immediately of any unauthorized use of your account.</li>
                        <li>We reserve the right to terminate accounts that violate our policies or provide false information.</li>
                    </ul>
                </section>

                {/* Section 4 */}
                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-3">4. Data Privacy & Ownership</h2>
                    <p className="text-gray-600 leading-relaxed">
                        Your medical data belongs to you. MedTag acts as a custodian of your records. We employ industry-standard encryption to protect your data. However, you acknowledge that no method of transmission over the internet is 100% secure. By using our service, you grant us permission to store, process, and display your data as requested by you (e.g., sharing with a doctor).
                    </p>
                </section>

                {/* Section 5 */}
                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-3">5. Prohibited Conduct</h2>
                    <p className="text-gray-600 leading-relaxed mb-2">You agree not to:</p>
                    <ul className="list-disc pl-5 space-y-2 text-gray-600 marker:text-[#1D7D4B]">
                        <li>Use the service for any illegal purpose.</li>
                        <li>Upload false, misleading, or malicious data.</li>
                        <li>Attempt to interfere with the proper working of the platform (e.g., hacking, viruses).</li>
                        <li>Share another person's private medical data without their explicit consent.</li>
                    </ul>
                </section>

                {/* Section 6 */}
                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-3">6. Limitation of Liability</h2>
                    <p className="text-gray-600 leading-relaxed">
                        To the fullest extent permitted by law, MedTag shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses.
                    </p>
                </section>

                {/* Section 7 */}
                <section>
                    <h2 className="text-xl font-bold text-gray-900 mb-3">7. Changes to Terms</h2>
                    <p className="text-gray-600 leading-relaxed">
                        We may modify these Terms at any time. We will notify users of any significant changes. Your continued use of MedTag after such changes constitutes your acceptance of the new Terms.
                    </p>
                </section>

                <hr className="border-gray-100" />

                {/* Contact Section */}
                <section className="text-center pt-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Questions?</h3>
                    <p className="text-gray-600 mb-4">
                        If you have any questions about these Terms, please contact us.
                    </p>
                    <Link 
                        to="/contact" 
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#1D7D4B] text-white rounded-xl font-bold hover:bg-[#155e38] transition-all shadow-lg shadow-green-100"
                    >
                        <PiShieldCheck size={20} /> Contact Support
                    </Link>
                </section>

            </div>
        </div>

        {/* Footer Simple */}
        <div className="text-center mt-12 text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} MedTag. All rights reserved.
        </div>

      </div>
    </div>
  );
}

export default TermsOfService;