import React from "react";
import { Link } from "react-router-dom";

function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#74FF79] to-[#F8FFF8]">
      {/* Header */}
      <div className="w-full py-5">
        <div className="flex flex-wrap justify-between items-center w-full px-4 md:px-12">
          <Link
            to="/"
            className="flex items-center gap-1 text-[24px] font-extrabold mb-2"
          >
            <img src="/assets/logo/logo.svg" alt="MedTag" />
            <h1 className="text-primary">MedTag</h1>
          </Link>
          <Link
            to="/login"
            className="w-[100px] h-[35px] rounded-md bg-primary text-white flex justify-center items-center font-semibold"
          >
            Login
          </Link>
        </div>
      </div>

      {/* Privacy Policy Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-black text-[#315304] mb-6 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-lg text-[#1F300A] max-w-2xl mx-auto leading-relaxed font-medium">
            Last updated: December 2024
          </p>
        </div>

        {/* Privacy Policy Content */}
        <div className="bg-white rounded-2xl shadow-lg p-8 sm:p-12">
          {/* Introduction */}
          <section className="mb-12">
            <h2 className="text-2xl font-black text-[#1D7D4B] mb-6 border-b border-green-100 pb-3">
              1. Introduction
            </h2>
            <p className="text-[#1F300A] leading-relaxed mb-4 font-medium">
              Welcome to MedTag. We are committed to protecting your privacy and ensuring the security of your personal health information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our medical records management platform.
            </p>
            <p className="text-[#1F300A] leading-relaxed font-medium">
              By accessing or using MedTag, you agree to the terms of this Privacy Policy. If you do not agree with the terms, please do not access our platform.
            </p>
          </section>

          {/* Information We Collect */}
          <section className="mb-12">
            <h2 className="text-2xl font-black text-[#1D7D4B] mb-6 border-b border-green-100 pb-3">
              2. Information We Collect
            </h2>
            
            <h3 className="text-xl font-bold text-[#25995C] mb-4">Personal Information</h3>
            <ul className="list-disc list-inside text-[#1F300A] leading-relaxed mb-6 space-y-2 font-medium">
              <li>Full name, email address, and contact information</li>
              <li>Date of birth and demographic information</li>
              <li>Medical history, prescriptions, and treatment records</li>
              <li>Insurance information and healthcare provider details</li>
              <li>Emergency contact information</li>
            </ul>

            <h3 className="text-xl font-bold text-[#25995C] mb-4">Technical Information</h3>
            <ul className="list-disc list-inside text-[#1F300A] leading-relaxed mb-6 space-y-2 font-medium">
              <li>IP address, browser type, and device information</li>
              <li>Usage data and platform interaction patterns</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>

            <h3 className="text-xl font-bold text-[#25995C] mb-4">Medical Data</h3>
            <ul className="list-disc list-inside text-[#1F300A] leading-relaxed space-y-2 font-medium">
              <li>Laboratory results and diagnostic reports</li>
              <li>Doctor's notes and clinical observations</li>
              <li>Medication lists and prescription records</li>
              <li>Treatment plans and progress notes</li>
              <li>Medical images and scan results</li>
            </ul>
          </section>

          {/* How We Use Your Information */}
          <section className="mb-12">
            <h2 className="text-2xl font-black text-[#1D7D4B] mb-6 border-b border-green-100 pb-3">
              3. How We Use Your Information
            </h2>
            <ul className="list-disc list-inside text-[#1F300A] leading-relaxed space-y-3 font-medium">
              <li>To provide and maintain our medical records management services</li>
              <li>To facilitate secure sharing of medical information with authorized healthcare providers</li>
              <li>To personalize your experience and improve our platform</li>
              <li>To send important updates about your account and service changes</li>
              <li>To comply with legal obligations and regulatory requirements</li>
              <li>To conduct research and analysis to improve healthcare outcomes (anonymized data only)</li>
              <li>To prevent fraud and ensure platform security</li>
            </ul>
          </section>

          {/* Data Security */}
          <section className="mb-12">
            <h2 className="text-2xl font-black text-[#1D7D4B] mb-6 border-b border-green-100 pb-3">
              4. Data Security
            </h2>
            <p className="text-[#1F300A] leading-relaxed mb-4 font-medium">
              We implement comprehensive security measures to protect your medical information:
            </p>
            <ul className="list-disc list-inside text-[#1F300A] leading-relaxed space-y-3 font-medium">
              <li><strong>Encryption:</strong> All data is encrypted in transit and at rest using AES-256 encryption</li>
              <li><strong>Access Controls:</strong> Strict role-based access controls and authentication protocols</li>
              <li><strong>HIPAA Compliance:</strong> Fully compliant with Health Insurance Portability and Accountability Act standards</li>
              <li><strong>Regular Audits:</strong> Continuous security monitoring and regular penetration testing</li>
              <li><strong>Data Backup:</strong> Secure, encrypted backups with disaster recovery protocols</li>
              <li><strong>Employee Training:</strong> Comprehensive privacy and security training for all staff</li>
            </ul>
          </section>

          {/* Data Sharing and Disclosure */}
          <section className="mb-12">
            <h2 className="text-2xl font-black text-[#1D7D4B] mb-6 border-b border-green-100 pb-3">
              5. Data Sharing and Disclosure
            </h2>
            <p className="text-[#1F300A] leading-relaxed mb-4 font-medium">
              We do not sell your personal or medical information. We may share your data only in the following circumstances:
            </p>
            <ul className="list-disc list-inside text-[#1F300A] leading-relaxed space-y-3 font-medium">
              <li><strong>With Your Consent:</strong> When you explicitly authorize sharing with specific healthcare providers</li>
              <li><strong>Healthcare Providers:</strong> With medical professionals involved in your care</li>
              <li><strong>Legal Requirements:</strong> When required by law, court order, or government request</li>
              <li><strong>Emergency Situations:</strong> In life-threatening emergencies where immediate access to medical information is critical</li>
              <li><strong>Service Providers:</strong> With trusted partners who assist in platform operation (under strict confidentiality agreements)</li>
            </ul>
          </section>

          {/* Your Rights */}
          <section className="mb-12">
            <h2 className="text-2xl font-black text-[#1D7D4B] mb-6 border-b border-green-100 pb-3">
              6. Your Rights
            </h2>
            <p className="text-[#1F300A] leading-relaxed mb-6 font-medium">
              You have the following rights regarding your personal and medical information:
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-bold text-[#25995C] mb-2">Access and Portability</h4>
                <p className="text-sm text-[#1F300A] font-medium">Right to access your data and request copies in standard formats</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-bold text-[#25995C] mb-2">Correction</h4>
                <p className="text-sm text-[#1F300A] font-medium">Right to correct inaccurate or incomplete information</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-bold text-[#25995C] mb-2">Deletion</h4>
                <p className="text-sm text-[#1F300A] font-medium">Right to request deletion of your personal information</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-bold text-[#25995C] mb-2">Restriction</h4>
                <p className="text-sm text-[#1F300A] font-medium">Right to restrict processing of your data in certain circumstances</p>
              </div>
            </div>
          </section>

          {/* Contact Information */}
          <section className="mb-12">
            <h2 className="text-2xl font-black text-[#1D7D4B] mb-6 border-b border-green-100 pb-3">
              7. Contact Information
            </h2>
            <div className="bg-green-50 p-6 rounded-lg">
              <p className="text-[#1F300A] leading-relaxed mb-4 font-medium">
                If you have any questions about this Privacy Policy or our data practices, please contact us:
              </p>
              <div className="space-y-2 font-medium">
                <p className="text-[#1F300A]"><strong>Email:</strong> privacy@medtag.com</p>
                <p className="text-[#1F300A]"><strong>Phone:</strong> +1 (555) 123-HELP</p>
                <p className="text-[#1F300A]"><strong>Address:</strong> 123 Healthcare Avenue, Medical District, CA 94102</p>
                <p className="text-[#1F300A]"><strong>Data Protection Officer:</strong> dpo@medtag.com</p>
              </div>
            </div>
          </section>

          {/* Policy Updates */}
          <section>
            <h2 className="text-2xl font-black text-[#1D7D4B] mb-6 border-b border-green-100 pb-3">
              8. Policy Updates
            </h2>
            <p className="text-[#1F300A] leading-relaxed mb-4 font-medium">
              We may update this Privacy Policy from time to time to reflect changes in our practices or legal requirements. We will notify you of any material changes by posting the updated policy on our platform and updating the "Last updated" date.
            </p>
            <p className="text-[#1F300A] leading-relaxed font-medium">
              We encourage you to review this Privacy Policy periodically to stay informed about how we are protecting your information.
            </p>
          </section>
        </div>

        {/* Action Buttons */}
        <div className="mt-12 text-center">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:scale-105 transition-transform duration-300 shadow-lg"
            >
              Contact Us
            </Link>
            <Link
              to="/"
              className="bg-transparent border border-primary text-primary px-6 py-3 rounded-lg font-semibold hover:scale-105 transition-transform duration-300 hover:bg-primary hover:text-white"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;