import React from "react";
import { Link } from "react-router-dom";
import { GiMedicalPack, GiHeartPlus, GiShield } from "react-icons/gi";
import { MdSecurity, MdAccessTime, MdShare } from "react-icons/md";

function GetStarted() {
  const features = [
    {
      icon: <GiMedicalPack className="text-4xl" />,
      title: "Comprehensive Medical Profile",
      description: "Store all your medical records, prescriptions, lab results, and doctor notes in one secure place."
    },
    {
      icon: <MdSecurity className="text-4xl" />,
      title: "HIPAA Compliant Security",
      description: "Your data is encrypted and protected with enterprise-grade security measures."
    },
    {
      icon: <GiHeartPlus className="text-4xl" />,
      title: "AI-Powered Insights",
      description: "Get intelligent analysis of your health trends and personalized recommendations."
    },
    {
      icon: <MdAccessTime className="text-4xl" />,
      title: "24/7 Access Anywhere",
      description: "Access your medical records anytime, anywhere through our secure mobile app."
    },
    {
      icon: <MdShare className="text-4xl" />,
      title: "Easy Sharing",
      description: "Securely share your medical records with healthcare providers when needed."
    },
    {
      icon: <GiShield className="text-4xl" />,
      title: "Emergency Ready",
      description: "Critical information available instantly in emergency situations."
    }
  ];

  const plans = [
    {
      name: "Basic",
      price: "Free",
      period: "forever",
      features: [
        "Up to 10 document storage",
        "Basic health tracking",
        "Mobile app access",
        "Email support"
      ],
      recommended: false
    },
    {
      name: "Professional",
      price: "$9.99",
      period: "per month",
      features: [
        "Unlimited document storage",
        "Advanced AI analysis",
        "Priority support",
        "Family accounts (up to 4)",
        "Custom health reports",
        "24/7 emergency access"
      ],
      recommended: true
    },
    {
      name: "Family",
      price: "$19.99",
      period: "per month",
      features: [
        "Everything in Professional",
        "Up to 8 family members",
        "Family health dashboard",
        "Pediatric tracking",
        "Senior care features",
        "Dedicated support manager"
      ],
      recommended: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link to="/" className="flex items-center gap-3">
              <img src="/assets/logo/logo.svg" alt="MedTag" className="h-8" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                MedTag
              </h1>
            </Link>
            <div className="flex items-center gap-4">
              <Link 
                to="/login" 
                className="text-gray-600 hover:text-blue-600 font-medium transition-colors duration-300"
              >
                Already have an account?
              </Link>
              <Link 
                to="/sign-up"
                className="netflix-button px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all duration-300"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-900 to-teal-800">
        {/* Background Elements - Without Animation */}
        <div className="absolute inset-0">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
              Start Your Health
              <span className="block text-teal-300">Journey Today</span>
            </h1>
            <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Join thousands of users who trust MedTag to securely manage their medical records. 
              Take control of your health data with our intuitive, secure platform.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 max-w-2xl mx-auto">
              {[
                { number: "50K+", label: "Active Users" },
                { number: "2M+", label: "Documents" },
                { number: "99.9%", label: "Uptime" },
                { number: "4.9/5", label: "Rating" }
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-white mb-2">{stat.number}</div>
                  <div className="text-blue-200 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>

            <Link 
              to="/sign-up"
              className="netflix-button inline-flex items-center px-12 py-4 bg-white text-blue-900 rounded-lg text-lg font-bold hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 shadow-2xl"
            >
              <span>Create Your Free Account</span>
              <div className="ml-3 w-6 h-6 bg-blue-900 rounded-full flex items-center justify-center text-white">
                →
              </div>
            </Link>
            
            <p className="text-blue-200 mt-4 text-sm">
              No credit card required • Free forever plan available
            </p>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-800 mb-4">
              Everything You Need for Your Health
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              MedTag provides comprehensive tools to manage your medical records securely and efficiently.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="p-8 bg-gradient-to-br from-blue-50 to-teal-50 rounded-2xl shadow-lg border border-blue-100 transition-all duration-300 hover:shadow-xl"
              >
                <div className="text-teal-500 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-800 mb-4">
              Choose Your Plan
            </h2>
            <p className="text-xl text-gray-600">
              Start free and upgrade when you need more features
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <div 
                key={index}
                className={`relative rounded-2xl p-8 transition-all duration-300 ${
                  plan.recommended 
                    ? 'bg-gradient-to-br from-blue-600 to-teal-600 text-white shadow-2xl' 
                    : 'bg-white text-gray-800 shadow-lg border border-gray-200'
                }`}
              >
                {plan.recommended && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-yellow-400 text-gray-900 px-4 py-1 rounded-full text-sm font-bold">
                      MOST POPULAR
                    </span>
                  </div>
                )}
                
                <h3 className={`text-2xl font-bold mb-4 ${plan.recommended ? 'text-white' : 'text-gray-800'}`}>
                  {plan.name}
                </h3>
                
                <div className="mb-6">
                  <span className="text-4xl font-black">{plan.price}</span>
                  {plan.period !== "forever" && (
                    <span className={`text-lg ${plan.recommended ? 'text-blue-100' : 'text-gray-600'}`}>
                      /{plan.period}
                    </span>
                  )}
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <div className={`w-5 h-5 rounded-full mr-3 flex items-center justify-center ${
                        plan.recommended ? 'bg-green-400' : 'bg-green-500'
                      }`}>
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className={plan.recommended ? 'text-blue-100' : 'text-gray-600'}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link 
                  to="/sign-up"
                  className={`block text-center py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
                    plan.recommended
                      ? 'bg-white text-blue-600 hover:bg-blue-50'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="py-16 bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-gray-800 mb-4">
            Ready to Take Control of Your Health?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join MedTag today and experience the future of medical record management.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/sign-up"
              className="netflix-button px-12 py-4 bg-blue-600 text-white rounded-lg text-lg font-bold hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-2xl flex items-center justify-center gap-3"
            >
              <span>Start Free Trial</span>
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-blue-600">
                →
              </div>
            </Link>
            <Link 
              to="/contact"
              className="netflix-button-secondary px-12 py-4 bg-transparent border-2 border-blue-600 text-blue-600 rounded-lg text-lg font-bold hover:bg-blue-600 hover:text-white transition-all duration-300 flex items-center justify-center gap-3"
            >
              <span>Contact Sales</span>
              <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white">
                💬
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GetStarted;