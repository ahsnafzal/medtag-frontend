import React, { useState } from "react";
import { Link } from "react-router-dom";

function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqData = [
    {
      question: "What is MedTag and how does it work?",
      answer: "MedTag is a secure digital platform that allows you to store, manage, and access your medical records anytime, anywhere. You can upload your medical documents, organize them securely, and share them with healthcare providers when needed."
    },
    {
      question: "Is my medical data secure with MedTag?",
      answer: "Yes, absolutely. We use enterprise-grade encryption and are fully HIPAA compliant. Your data is stored securely in encrypted servers and we follow strict privacy protocols to ensure your medical information remains confidential."
    },
    {
      question: "What types of medical documents can I upload?",
      answer: "You can upload various medical documents including PDFs, Word documents, Excel files, PowerPoint presentations, images (JPG, PNG, etc.), and text files. This covers lab reports, prescriptions, doctor's notes, medical history forms, and more."
    },
    {
      question: "How much does MedTag cost?",
      answer: "We offer a free plan that includes basic features and limited storage. For advanced features like unlimited storage, AI analysis, and priority support, we have affordable premium plans starting at $9.99/month."
    },
    {
      question: "Can I share my medical records with doctors?",
      answer: "Yes, you can securely share your medical records with healthcare providers. We provide secure sharing options that allow you to control what information is shared and with whom, ensuring your privacy is maintained."
    },
    {
      question: "Is there a mobile app available?",
      answer: "Yes, MedTag is available as a mobile app for both iOS and Android devices. You can download it from the App Store or Google Play Store to access your medical records on the go."
    },
    {
      question: "How do I reset my password?",
      answer: "You can reset your password by clicking on the 'Forgot Password' link on the login page. We'll send a password reset link to your registered email address."
    },
    {
      question: "Can I access my records offline?",
      answer: "Yes, with our mobile app you can download your important medical records for offline access. This ensures you have your critical health information available even without internet connection."
    }
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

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

      {/* FAQ Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-black text-[#315304] mb-6 tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-lg text-[#1F300A] max-w-2xl mx-auto leading-relaxed font-medium">
            Find answers to common questions about MedTag and how it can help you manage your medical records securely.
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqData.map((faq, index) => (
            <div 
              key={index} 
              className="bg-white rounded-xl shadow-lg border border-green-100 overflow-hidden transition-all duration-300 hover:shadow-xl"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-6 py-4 text-left flex justify-between items-center focus:outline-none"
              >
                <h3 className="text-lg font-bold text-[#1F300A] pr-4">
                  {faq.question}
                </h3>
                <span className="text-primary text-xl font-bold transform transition-transform duration-300">
                  {openIndex === index ? '−' : '+'}
                </span>
              </button>
              
              {openIndex === index && (
                <div className="px-6 pb-4">
                  <div className="border-t border-green-100 pt-4">
                    <p className="text-[#1F300A] leading-relaxed font-medium">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact Support Section */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-b from-green-200 to-white rounded-2xl shadow-lg py-8 px-6">
            <h2 className="text-2xl font-black text-[#315304] mb-4">
              Still have questions?
            </h2>
            <p className="text-[#1F300A] mb-6 font-medium">
              Can't find the answer you're looking for? Please contact our support team.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact"
                className="bg-primary text-white px-6 py-3 rounded-lg font-semibold hover:scale-105 transition-transform duration-300 shadow-lg"
              >
                Contact Support
              </Link>
              <Link
                to="/get-started"
                className="bg-transparent border border-primary text-primary px-6 py-3 rounded-lg font-semibold hover:scale-105 transition-transform duration-300 hover:bg-primary hover:text-white"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FAQ;