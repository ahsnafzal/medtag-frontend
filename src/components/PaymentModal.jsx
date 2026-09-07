import React, { useState, useEffect } from 'react';

import { loadStripe } from '@stripe/stripe-js';

import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

import axios from 'axios';

import { getAccessToken } from '../storage/storage';

import Swal from 'sweetalert2';

import {

  PiX, PiLockKeyFill, PiCreditCard,

  PiDeviceMobileSpeakerFill, PiDeviceMobileLight, PiShieldCheckFill

} from 'react-icons/pi';



// ✅ STRIPE PUBLISHABLE KEY

const stripeKey = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

/** When true (default): JazzCash / EasyPaisa use a simulated SMS + OTP; must match backend WALLET_PAYMENT_SANDBOX. */
const WALLET_SANDBOX =
  String(process.env.REACT_APP_WALLET_SANDBOX ?? 'true').toLowerCase() !== 'false';
const SANDBOX_WALLET_OTP = String(process.env.REACT_APP_WALLET_SANDBOX_OTP ?? '4242').trim() || '4242';

const maskPhoneDigits = (digits) =>
  digits && digits.length >= 7 ? `${digits.slice(0, 4)}●●●●${digits.slice(-3)}` : digits;



const CheckoutForm = ({ appointmentId, onSuccess, onCancel, amount }) => {

  const stripe = useStripe();

  const elements = useElements();

  const [clientSecret, setClientSecret] = useState('');
  const [amountToPay, setAmountToPay] = useState(amount || 0);

  const [isProcessing, setIsProcessing] = useState(false);
  const [isPreparingPayment, setIsPreparingPayment] = useState(false);
  const [paymentPrepareError, setPaymentPrepareError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('card');

  const [mobileNumber, setMobileNumber] = useState('');

  const [showOtpScreen, setShowOtpScreen] = useState(false);

  const [otpCode, setOtpCode] = useState('');



  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";



  // 1. Fetch Payment Intent from Backend

  useEffect(() => {
    setAmountToPay(amount || 0);
  }, [amount]);

  useEffect(() => {
    const prepareCheckout = async () => {
      setIsPreparingPayment(true);
      setPaymentPrepareError('');

      if (!appointmentId) {
        const msg = 'Appointment ID is missing. Cannot initialize payment.';
        console.error(msg);
        setPaymentPrepareError(msg);
        Swal.fire('Error', msg, 'error');
        setIsPreparingPayment(false);
        return;
      }

      const url = `${BASE_URL}/api/appointments/${appointmentId}/pay/`;

      try {
        if (paymentMethod === 'card') {
          setClientSecret('');
          console.log('Fetching Stripe payment intent from:', url);

          const res = await axios.post(url, { intent_for: 'card' }, {
            headers: { Authorization: `Bearer ${getAccessToken()}` }
          });

          console.log('Payment intent response:', res.data);
          if (res.data.client_secret) {
            setClientSecret(res.data.client_secret);
          }
          if (res.data.amount != null) {
            setAmountToPay(res.data.amount);
          }
        } else {
          /** JazzCash / EasyPaisa — sandbox checkout (no Stripe PaymentIntent needed). */
          setClientSecret('');
          if (!WALLET_SANDBOX) {
            setPaymentPrepareError('Mobile wallets are configured for sandbox only. Enable REACT_APP_WALLET_SANDBOX.');
            Swal.fire('Wallet unavailable', 'Mobile wallet sandbox is disabled in this build.', 'info');
            return;
          }

          console.log('Fetching wallet sandbox checkout from:', url);
          const res = await axios.post(url, { intent_for: 'wallet' }, {
            headers: { Authorization: `Bearer ${getAccessToken()}` }
          });
          console.log('Wallet checkout response:', res.data);

          if (res.data.wallet_mode !== true && res.data.amount == null) {
            setPaymentPrepareError('Unexpected response from wallet checkout.');
          }
          if (res.data.amount != null) {
            setAmountToPay(res.data.amount);
          }
        }
      } catch (error) {
        const message = error.response?.data?.error || error.message || 'Unable to initialize payment.';
        console.error('Checkout prepare error:', { url, paymentMethod, status: error.response?.status, message, fullError: error });
        setPaymentPrepareError(message);
        if (paymentMethod === 'card') {
          Swal.fire('Payment Setup Failed', message, 'error');
        }
      } finally {
        setIsPreparingPayment(false);
      }
    };

    if (appointmentId) {
      prepareCheckout();
    }
  }, [appointmentId, BASE_URL, paymentMethod]);

  // 2. Handle Payment Submission

  const handleSubmit = async (event) => {

    event.preventDefault();

    setIsProcessing(true);



    // ==========================================

    // 👉 STRICT CARD PAYMENT FLOW

    // ==========================================

    if (paymentMethod === 'card') {

      if (!stripe || !elements || !clientSecret) {

        Swal.fire('System Loading', 'Please wait for the secure payment system to load.', 'warning');

        setIsProcessing(false);

        return;

      }



      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        Swal.fire('Payment Error', 'Card input is not loaded yet. Please refresh or try again.', 'error');
        setIsProcessing(false);
        return;
      }
     

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {

        payment_method: { card: cardElement }

      });

      console.log('Stripe confirmCardPayment result:', { error, paymentIntent, status: paymentIntent?.status });

      if (error) {

        console.error('Stripe error:', error);
        Swal.fire('Incomplete or Invalid Details', error.message, 'error');

        setIsProcessing(false);

      } else if (paymentIntent) {
        console.log('Payment intent received:', { id: paymentIntent.id, status: paymentIntent.status, clientSecret: paymentIntent.client_secret });
        
        if (paymentIntent.status === 'succeeded') {
          console.log('Payment succeeded, confirming with backend');
          confirmPaymentToBackend(paymentIntent.id, 'card');
        } else {
          console.warn(`Payment status is '${paymentIntent.status}', not 'succeeded'. Expected 'succeeded' but got '${paymentIntent.status}'.`);
          Swal.fire('Payment Processing', `Status: ${paymentIntent.status}. This may take a moment.`, 'info');
          // Still try to confirm with backend
          confirmPaymentToBackend(paymentIntent.id, 'card');
        }

      } else {
        console.error('No error and no paymentIntent returned');
        Swal.fire('Payment Error', 'Unexpected response from payment system', 'error');
        setIsProcessing(false);
      }

    }

   

    // ==========================================

    // 👉 JAZZCASH / EASYPAISA OTP FLOW

    // ==========================================

    else {

      if (!WALLET_SANDBOX) {
        Swal.fire('Unavailable', 'JazzCash / EasyPaisa test mode is off. Enable sandbox in environment settings.', 'info');
        setIsProcessing(false);
        return;
      }

      if (!showOtpScreen) {

        if (mobileNumber.length < 11) {

          Swal.fire('Invalid Number', 'Please enter a valid 11-digit mobile number.', 'warning');

          setIsProcessing(false);

          return;

        }

        setTimeout(() => {

          setIsProcessing(false);

          setShowOtpScreen(true);

          Swal.fire({
            icon: 'info',
            title: 'OTP (sandbox)',
            html: WALLET_SANDBOX
              ? `<p>Demo SMS to <strong>${maskPhoneDigits(mobileNumber)}</strong></p><p class="mt-2">Test code: <strong>${SANDBOX_WALLET_OTP}</strong></p>`
              : `A code would be sent to ${mobileNumber}`,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 4500,
          });

        }, 800);

      } else {

        const digits = String(otpCode || '').replace(/\D/g, '');
        const sandboxDigits = String(SANDBOX_WALLET_OTP || '4242').replace(/\D/g, '');
        const minLen = Math.max(sandboxDigits.length, 4);
        if (!digits || digits.length < minLen) {

           Swal.fire('Invalid OTP', `Enter the full sandbox OTP: ${sandboxDigits}.`, 'warning');

           setIsProcessing(false);

           return;

        }

        const fakeTxnId = `${paymentMethod.toUpperCase()}_SANDBOX_${Date.now().toString(36).toUpperCase()}`;

        confirmPaymentToBackend(fakeTxnId, paymentMethod, { otp: otpCode });

      }

    }

  };



  // 3. Confirm with Backend

  const confirmPaymentToBackend = async (transactionId, methodType, extra = {}) => {

    console.log('Confirming payment:', { appointmentId, transactionId, methodType, amountToPay });

    try {

        const body = {

            transaction_id: transactionId,

            method: methodType,

            ...extra,

        };

        const res = await axios.post(`${BASE_URL}/api/appointments/${appointmentId}/confirm-payment/`, body, {

            headers: { Authorization: `Bearer ${getAccessToken()}` }

        });

        console.log('Payment confirmation response:', res.data);

        const walletNote = WALLET_SANDBOX && ['jazzcash', 'easypaisa'].includes(methodType)

          ? '\n(Sandbox wallet — no real charge.)'

          : '';

        Swal.fire('Payment Successful!', `Your payment of $${amountToPay} is confirmed.\nTXN ID: ${transactionId}${walletNote}`, 'success');

        setIsProcessing(false);

        onSuccess();

    } catch (err) {
        const errorMsg = err.response?.data?.error || 'Payment processed, but verification failed on server.';
        console.error("Payment confirmation error:", err);
        Swal.fire('Error', errorMsg, 'error');

        setIsProcessing(false);

    }

  };



  const handleTabChange = (method) => {

      setPaymentMethod(method);

      setShowOtpScreen(false);

      setOtpCode('');
      setMobileNumber('');

  };

  const walletTabLoading =
    WALLET_SANDBOX && (paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && isPreparingPayment;



  return (

    <form onSubmit={handleSubmit} className="p-6 space-y-6">

      {/* ERROR DISPLAY */}
      {paymentPrepareError && (
        <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 rounded-xl text-sm font-bold">
          ⚠️ {paymentPrepareError}
        </div>
      )}
     

      {/* AMOUNT DISPLAY */}

      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-center flex justify-between items-center px-8">

        <p className="text-sm text-gray-500 font-bold uppercase">Amount Due</p>

        <p className="text-3xl font-black text-[#1D7D4B]">${amountToPay || "0.00"}</p>

      </div>



      {/* TABS FOR PAYMENT METHODS */}

      {!showOtpScreen && (

          <div>

            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Select Payment Method</label>

            <div className="grid grid-cols-3 gap-2">

               <div onClick={() => handleTabChange('card')} className={`cursor-pointer p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'card' ? 'border-[#1D7D4B] bg-green-50 text-[#1D7D4B]' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200'}`}>

                  <PiCreditCard size={24} />

                  <span className="text-[10px] font-bold uppercase">Card</span>

               </div>

               <div onClick={() => handleTabChange('jazzcash')} className={`cursor-pointer p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'jazzcash' ? 'border-red-600 bg-red-50 text-red-600' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200'}`}>

                  <PiDeviceMobileSpeakerFill size={24} />

                  <span className="text-[10px] font-bold uppercase">JazzCash</span>

               </div>

               <div onClick={() => handleTabChange('easypaisa')} className={`cursor-pointer p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${paymentMethod === 'easypaisa' ? 'border-green-500 bg-green-50 text-green-600' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200'}`}>

                  <PiDeviceMobileLight size={24} />

                  <span className="text-[10px] font-bold uppercase">EasyPaisa</span>

               </div>

            </div>

          </div>

      )}



      {/* DYNAMIC INPUT AREA */}

      <div className="min-h-[100px]">

       

        {/* CARD INPUT UI */}

        {paymentMethod === 'card' && (

          <div className="animate-fade-in">

            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Enter Card Details</label>

            <div className="p-4 border-2 border-gray-200 rounded-xl bg-white focus-within:border-[#1D7D4B] focus-within:ring-1 focus-within:ring-[#1D7D4B] transition-all shadow-sm">

              <CardElement options={{

                style: {

                  base: { fontSize: '16px', color: '#1f2937', fontFamily: 'sans-serif', '::placeholder': { color: '#9ca3af' } },

                  invalid: { color: '#ef4444', iconColor: '#ef4444' }

                },

                hidePostalCode: false

              }}/>

            </div>

            <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1"><PiShieldCheckFill className="text-[#1D7D4B]"/> Secured and encrypted by Stripe</p>

          </div>

        )}



        {/* MOBILE WALLET UI */}

        {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && !showOtpScreen && (

          <div className="animate-fade-in">

             <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">

                {paymentMethod === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'} Account Number

             </label>

             <input

               type="tel"

               placeholder="03XX XXXXXXX"

               maxLength={11}

               value={mobileNumber}

               onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}

               className={`w-full p-4 border-2 rounded-xl outline-none transition-colors font-bold text-lg tracking-widest ${paymentMethod === 'jazzcash' ? 'focus:border-red-500' : 'focus:border-green-500'}`}

             />

          </div>

        )}



        {/* MOBILE WALLET OTP */}

        {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && showOtpScreen && (

          <div className="animate-fade-in bg-gray-50 p-6 rounded-xl border border-gray-200 text-center">

             <PiShieldCheckFill size={40} className="mx-auto text-green-500 mb-3" />

             <h4 className="font-bold text-gray-800 mb-1">Verify Your Payment</h4>

             <p className="text-xs text-gray-500 mb-4">
               {WALLET_SANDBOX
                 ? <>Enter your test OTP (sandbox — no real SMS).</>
                 : <>Enter the MPIN/OTP sent to your mobile.</>}
             </p>

             {WALLET_SANDBOX && mobileNumber.length >= 7 ? (
               <div className={`mb-4 rounded-xl border-2 border-dashed p-4 text-left text-sm ${paymentMethod === 'jazzcash' ? 'border-red-200 bg-red-50/80' : 'border-green-200 bg-green-50/80'}`}>
                 <p className="font-bold text-gray-800 mb-1">Simulated SMS to {maskPhoneDigits(mobileNumber)}</p>
                 <p className="text-[11px] text-gray-600 mb-2">Test code (dummy payment flow, similar idea to Stripe test cards):</p>
                 <p className="font-mono text-2xl font-black tracking-[0.15em] text-gray-900 text-center">{SANDBOX_WALLET_OTP}</p>
               </div>
             ) : null}

             <input

               type="text"

               placeholder={WALLET_SANDBOX ? SANDBOX_WALLET_OTP : '• • • •'}

               maxLength={12}

               value={otpCode}

               onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}

               className="w-full max-w-[220px] mx-auto block text-center p-3 border-2 border-gray-300 rounded-xl outline-none focus:border-green-500 font-black text-xl tracking-[0.3em]"

             />

          </div>

        )}

      </div>



      {/* BUTTONS */}

      {paymentPrepareError && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {paymentPrepareError}
        </div>
      )}

      <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">

         <button type="button" onClick={onCancel} className="px-5 py-2.5 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>

         

         <button type="submit" disabled={isProcessing || (paymentMethod === 'card' && (!stripe || !elements || !clientSecret)) || walletTabLoading} className="px-6 py-2.5 bg-gray-900 text-white rounded-xl font-bold shadow-lg hover:bg-black transition-all flex items-center gap-2 disabled:opacity-50">

           {isProcessing ? 'Processing...' : (

               <><PiLockKeyFill /> {paymentMethod === 'card' ? ((!stripe || !elements || !clientSecret) ? 'Loading payment...' : 'Pay Securely') : walletTabLoading ? 'Loading...' : (!showOtpScreen ? 'Send OTP' : 'Verify & Pay')}</>

           )}

         </button>

      </div>

    </form>

  );

};



export const PaymentModal = (props) => {

  return (

    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fade-in">

      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">

        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">

          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><PiShieldCheckFill className="text-[#1D7D4B]"/> Secure Checkout</h3>

          <button onClick={props.onCancel} className="text-gray-400 hover:text-gray-600 bg-white rounded-full p-1 shadow-sm">

            <PiX size={20} />

          </button>

        </div>



        <div className="overflow-y-auto">

            <Elements stripe={stripePromise}>

               <CheckoutForm {...props} />

            </Elements>

        </div>

      </div>

    </div>

  );

};