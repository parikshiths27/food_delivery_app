import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Building2, CheckCircle2, ShieldCheck, QrCode, Lock, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Checkout = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);

  // Credit Card Form State
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchOrder = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/orders/${id}/`);
        setOrder(response.data);
      } catch (error) {
        console.error('Error fetching order details:', error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, user, navigate]);

  const processingSteps = [
    "Establishing secure connection to NammaPay Gateway...",
    "Encrypting payment authorization tokens...",
    "Verifying bank credentials & signature stamps...",
    "Awaiting merchant confirmation code...",
    "Finalizing order transaction log..."
  ];

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setProcessingStep(0);

    // Simulate multi-step gateway transitions
    const stepInterval = setInterval(() => {
      setProcessingStep(prev => {
        if (prev < processingSteps.length - 1) {
          return prev + 1;
        }
        clearInterval(stepInterval);
        return prev;
      });
    }, 700);

    // Dynamic wait for premium feeling
    await new Promise(resolve => setTimeout(resolve, 3600));
    clearInterval(stepInterval);
    
    try {
      await axios.post(`http://127.0.0.1:8000/api/orders/${id}/process_payment/`, {
        payment_method: paymentMethod
      });
      
      setIsSuccess(true);
      
      setTimeout(() => {
        navigate(`/order/${id}`);
      }, 2500);
      
    } catch (error) {
      console.error('Payment failed:', error);
      setIsProcessing(false);
      alert('Simulated payment failed. Please check backend integration.');
    }
  };

  if (loading || !order) {
    return (
      <div className="min-h-screen pt-32 flex flex-col justify-center items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
        <span className="font-semibold text-gray-500">Securing order records...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16 bg-transparent">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Step Indicator / Status Header */}
        <div className="mb-10 text-center relative z-10">
          <span className="text-[10px] font-black uppercase text-primary tracking-widest bg-rose-50 dark:bg-rose-950/45 px-3.5 py-1.5 rounded-full shadow-sm">Secure Payment Gateway</span>
          <h1 className="text-4xl md:text-5xl font-serif font-black text-gray-900 dark:text-dark-text mt-4 mb-2">Checkout Order</h1>
          <p className="text-gray-500 dark:text-gray-400 font-bold text-sm">
            Order ID: #{order.id} | Preparing from {order.restaurant_details?.name}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-stretch relative">
          {/* Billing Breakdown Sidebar */}
          <div className="w-full lg:w-[350px] shrink-0">
            <div className="bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between h-full">
              <div>
                <h3 className="text-lg font-serif font-black text-gray-900 dark:text-dark-text mb-4 border-b border-gray-100 dark:border-gray-800 pb-3">
                  Summary
                </h3>
                
                <div className="space-y-4 text-sm font-semibold text-gray-600 dark:text-gray-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-gray-900 dark:text-dark-text font-bold">₹{Math.round(order.total_amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes & Fee</span>
                    <span className="text-emerald-600 font-black">INCLUDED</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ETA</span>
                    <span className="text-gray-900 dark:text-dark-text font-bold">35 mins</span>
                  </div>
                </div>
              </div>
              
              <div className="pt-6 border-t border-gray-100 dark:border-gray-800 mt-6">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Grand Total</p>
                <p className="text-3xl font-serif font-black text-primary mt-1">₹{Math.round(order.total_amount)}</p>
              </div>
            </div>
          </div>

          {/* Payment Option & Interactive Details Form */}
          <div className="flex-1 bg-white dark:bg-dark-card border border-gray-150 dark:border-gray-800/80 rounded-3xl p-6 md:p-8 shadow-md">
            
            {/* Form */}
            <form onSubmit={handlePayment} className="space-y-6">
              
              {/* Payment Methods Tabs */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  className={`py-3 px-2 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                    paymentMethod === 'UPI'
                      ? 'border-primary bg-rose-50/10 dark:bg-rose-950/5 text-primary'
                      : 'border-gray-150 dark:border-gray-800 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <Smartphone className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-bold">UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('Credit Card')}
                  className={`py-3 px-2 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                    paymentMethod === 'Credit Card'
                      ? 'border-primary bg-rose-50/10 dark:bg-rose-950/5 text-primary'
                      : 'border-gray-150 dark:border-gray-800 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <CreditCard className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-bold">Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('Net Banking')}
                  className={`py-3 px-2 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                    paymentMethod === 'Net Banking'
                      ? 'border-primary bg-rose-50/10 dark:bg-rose-950/5 text-primary'
                      : 'border-gray-150 dark:border-gray-800 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <Building2 className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-bold">Net Banking</span>
                </button>
              </div>

              {/* Dynamic Sub-forms */}
              <div className="min-h-[220px]">
                
                {/* 1. UPI Sub-form */}
                {paymentMethod === 'UPI' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row items-center gap-6 justify-center py-4"
                  >
                    <div className="bg-rose-50 dark:bg-rose-950/20 p-4.5 rounded-2xl border border-rose-100 dark:border-rose-900/40 relative">
                      <QrCode className="w-32 h-32 text-gray-850 dark:text-rose-100" />
                      {/* Scanning visual overlay */}
                      <div className="absolute left-0 top-0 w-full h-1 bg-primary/80 animate-bounce rounded" />
                    </div>
                    <div className="text-center md:text-left space-y-2 max-w-xs">
                      <h4 className="font-extrabold text-gray-900 dark:text-dark-text text-base">Instant UPI Scan & Pay</h4>
                      <p className="text-gray-500 dark:text-gray-400 text-xs font-medium leading-relaxed">
                        Scan this QR with Google Pay, PhonePe, or Paytm. Or input your Virtual Payment Address (VPA) below.
                      </p>
                      <input 
                        type="text" 
                        placeholder="yourname@okhdfcbank"
                        className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400 font-bold mt-2"
                      />
                    </div>
                  </motion.div>
                )}

                {/* 2. Credit Card Sub-form */}
                {paymentMethod === 'Credit Card' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    {/* Glowing Credit Card Graphic */}
                    <div className="perspective-[1000px] w-full flex justify-center py-2">
                      <motion.div 
                        animate={{ rotateY: isCardFlipped ? 180 : 0 }}
                        transition={{ duration: 0.6 }}
                        className="w-full max-w-[340px] h-48 rounded-2xl p-5 bg-gradient-to-br from-gray-900 to-rose-950 text-white relative shadow-xl transform-style-3d border border-gray-800"
                      >
                        {/* Front Side */}
                        <div className="absolute inset-0 p-5 flex flex-col justify-between backface-hidden">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold tracking-widest text-rose-300">NAMMA ELITE</span>
                            <span className="font-black italic text-sm text-white">VISA</span>
                          </div>
                          
                          <div className="text-xl font-bold tracking-wider font-mono my-2 text-center text-rose-100">
                            {cardNumber || "•••• •••• •••• ••••"}
                          </div>
                          
                          <div className="flex justify-between items-center text-[10px]">
                            <div>
                              <p className="text-rose-300 font-medium uppercase">Cardholder</p>
                              <p className="font-bold text-sm tracking-wide mt-0.5 uppercase line-clamp-1">{cardName || "YOUR NAME"}</p>
                            </div>
                            <div>
                              <p className="text-rose-300 font-medium uppercase">Expiry</p>
                              <p className="font-bold text-sm tracking-wide mt-0.5">{cardExpiry || "MM/YY"}</p>
                            </div>
                          </div>
                        </div>

                        {/* Back Side (CVV) */}
                        <div className="absolute inset-0 py-5 flex flex-col justify-between backface-hidden rotate-y-180 bg-gray-900 rounded-2xl">
                          <div className="w-full h-8 bg-black mt-2" />
                          <div className="px-5 flex items-center justify-end gap-3 mt-4">
                            <span className="text-[10px] text-gray-400 font-bold">SIGNATURE / CVV</span>
                            <span className="bg-white text-gray-900 px-3 py-1 font-mono font-bold text-sm rounded shadow">
                              {cardCvv || "•••"}
                            </span>
                          </div>
                          <div className="px-5 text-[9px] text-gray-500 font-bold mb-2">Simulated card, zero storage.</div>
                        </div>
                      </motion.div>
                    </div>

                    {/* Inputs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Card Number</label>
                        <input 
                          type="text" 
                          maxLength="19"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                          onFocus={() => setIsCardFlipped(false)}
                          placeholder="4111 2222 3333 4444"
                          className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400 font-bold"
                          required
                        />
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Cardholder Name</label>
                        <input 
                          type="text" 
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          onFocus={() => setIsCardFlipped(false)}
                          placeholder="Karthik Gowda"
                          className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400 font-bold"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4 md:col-span-2">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Expiry Date</label>
                          <input 
                            type="text" 
                            maxLength="5"
                            value={cardExpiry}
                            onChange={(e) => {
                              let val = e.target.value.replace(/\D/g, '');
                              if (val.length > 2) {
                                val = `${val.substring(0,2)}/${val.substring(2,4)}`;
                              }
                              setCardExpiry(val);
                            }}
                            onFocus={() => setIsCardFlipped(false)}
                            placeholder="MM/YY"
                            className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400 font-bold"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300">CVV / Security Code</label>
                          <input 
                            type="password" 
                            maxLength="3"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                            onFocus={() => setIsCardFlipped(true)}
                            onBlur={() => setIsCardFlipped(false)}
                            placeholder="•••"
                            className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-dark-text focus:outline-none focus:border-primary placeholder-gray-400 font-bold"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. Net Banking Sub-form */}
                {paymentMethod === 'Net Banking' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-6"
                  >
                    {['SBI', 'HDFC', 'ICICI', 'Axis'].map((bank) => (
                      <button
                        type="button"
                        key={bank}
                        className="py-4 border border-gray-150 dark:border-gray-800 rounded-2xl font-black text-gray-850 dark:text-gray-300 bg-gray-50/50 dark:bg-gray-800/40 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center justify-center cursor-pointer shadow-sm text-sm"
                      >
                        🏦 {bank}
                      </button>
                    ))}
                    <div className="col-span-2 sm:col-span-4 mt-2">
                      <select className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-150 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs text-gray-750 dark:text-gray-300 font-bold focus:outline-none">
                        <option>Choose Another Indian Bank...</option>
                        <option>Canara Bank</option>
                        <option>Union Bank</option>
                        <option>Karnataka Bank</option>
                        <option>Bank of Baroda</option>
                      </select>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Secure checkout triggers */}
              <button 
                type="submit"
                disabled={isProcessing}
                className="w-full bg-gradient-to-r from-primary to-rose-600 hover:opacity-95 text-white font-extrabold py-4 px-4 rounded-2xl transition shadow-xl flex justify-center items-center gap-1.5 cursor-pointer text-base"
              >
                <Lock className="w-4.5 h-4.5" />
                Pay Securely · ₹{Math.round(order.total_amount)}
              </button>
              
              <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase flex items-center justify-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                PCI-DSS Complaint · 256-Bit Encrypted Transfer
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Cinematic Processing Overlay */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-dark-bg/85 dark:bg-black/90 backdrop-blur-md z-50 flex flex-col justify-center items-center text-white px-4"
          >
            <div className="relative w-40 h-40 flex items-center justify-center mb-8">
              {/* Outer spinning ring */}
              <div className="absolute inset-0 border-4 border-white/10 border-t-primary rounded-full animate-spin" />
              {/* Inner glowing pulse */}
              <div className="w-24 h-24 bg-gradient-to-br from-primary to-rose-600 rounded-full flex items-center justify-center shadow-3xl animate-pulse">
                <Lock className="w-8 h-8 text-white" />
              </div>
            </div>

            <motion.p 
              key={processingStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-lg md:text-xl font-bold font-serif text-center text-rose-100 max-w-md h-8"
            >
              {processingSteps[processingStep]}
            </motion.p>
            
            <p className="text-xs text-gray-400 font-bold uppercase mt-12 tracking-widest animate-pulse">Please do not refresh or hit back</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cinematic Success Screen */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 bg-dark-bg/95 dark:bg-black/95 backdrop-blur-lg z-50 flex flex-col justify-center items-center text-white px-4"
          >
            <div className="bg-dark-card border border-rose-500/20 p-8 md:p-10 rounded-3xl shadow-2xl text-center max-w-md w-full relative overflow-hidden">
              {/* Glowing success background */}
              <div className="absolute -inset-10 bg-radial from-emerald-500/10 to-transparent blur-xl pointer-events-none -z-10" />

              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
              >
                <CheckCircle2 className="w-24 h-24 text-emerald-500 mx-auto mb-6 drop-shadow-lg" />
              </motion.div>

              <h2 className="text-3xl md:text-4xl font-serif font-black text-rose-100 mb-3">Order Confirmed!</h2>
              <p className="text-gray-400 font-semibold mb-8 text-sm">
                Your payment was received successfully. Sending order ticket to {order.restaurant_details?.name} kitchen.
              </p>
              
              <div className="inline-flex items-center text-xs font-black text-emerald-400 bg-emerald-950/40 border border-emerald-900 px-4 py-2 rounded-full gap-2">
                <span>Connecting to Order Live-Tracking</span>
                <ArrowRight className="w-3.5 h-3.5 animate-pulse" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Checkout;
