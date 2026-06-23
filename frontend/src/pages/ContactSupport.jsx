import React, { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { 
  HelpCircle, 
  MessageSquareCode, 
  Send, 
  Bot, 
  ChevronDown, 
  Sparkles, 
  Cpu, 
  Mail, 
  MessageSquare 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ContactSupport = () => {
  const { showToast } = useNotification();

  // Accordion state
  const [openFaqIdx, setOpenFaqIdx] = useState(null);

  // Feedback Form State
  const [subject, setSubject] = useState('');
  const [feedback, setFeedback] = useState('');
  const [sendingFeedback, setSendingFeedback] = useState(false);

  // AI Chatbot State
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! I am EcoBot, your intelligent campus recycling advisor. Ask me anything about e-waste rules, credit points, smart bin locations, or catalog items!' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [botTyping, setBotTyping] = useState(false);

  const toggleFaq = (idx) => {
    setOpenFaqIdx(prev => (prev === idx ? null : idx));
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!subject || !feedback) {
      showToast('Please fill out all feedback fields', 'error');
      return;
    }

    setSendingFeedback(true);
    setTimeout(() => {
      setSendingFeedback(false);
      showToast('Thank you! Your campus recycling feedback has been registered.', 'success');
      setSubject('');
      setFeedback('');
    }, 1800);
  };

  // AI Bot Response generator
  const getBotReply = (text) => {
    const cleanText = text.toLowerCase();
    
    // Simulate complex 'Thinking' logic
    if (cleanText.includes('hello') || cleanText.includes('hi') || cleanText.includes('hey')) {
      return "Hello there! I'm EcoBot, your dedicated AI recycling advisor. How can I assist your sustainability journey today?";
    }

    if (cleanText.includes('credit') || cleanText.includes('earn') || cleanText.includes('point')) {
      return "Analyzing reward ratios... \n\nGreen Credits are calculated based on material complexity. \n• Batteries: +15 pts\n• Cables: +25 pts\n• Phones: +100 pts\n• Laptops: +250 pts\n\nDrops are instantly verified via our IoT hardware sensors. Is there a specific item you're looking to dispose of?";
    }

    if (cleanText.includes('location') || cleanText.includes('where') || cleanText.includes('station') || cleanText.includes('bin')) {
      return "Locating smart bins... \n\nWe have 3 active stations:\n📍 Main Academic Lobby (Tower A)\n📍 CS Department (Floor 2)\n📍 Central Library Hall\n\nAll bins are currently ONLINE and reporting healthy sensor telemetry.";
    }

    if (cleanText.includes('reward') || cleanText.includes('redeem') || cleanText.includes('coupon') || cleanText.includes('coffee')) {
      return "Accessing rewards database... \n\nYou can redeem credits for campus benefits! Current hot items:\n☕ Canteen Coffee (50 pts)\n📚 Bookstore $10 Voucher (150 pts)\n🖨️ Printing Pass (40 pts)\n\nRedemption generates a unique ECB-code for instant validation at service desks.";
    }

    if (cleanText.includes('e-waste') || cleanText.includes('electronic') || cleanText.includes('environment')) {
      return "E-waste impact report: \n\nEvery device recycled prevents heavy metals (Lead, Cadmium, Mercury) from leaching into the soil. By using EcoBin, you're directly contributing to a circular university economy. For every 1kg recycled, we avoid approximately 1.45kg of CO2 emissions!";
    }

    if (cleanText.includes('badge') || cleanText.includes('milestone') || cleanText.includes('warrior')) {
      return "Checking achievement status... \n\nMilestones:\n🥉 Waste Warrior: 2.0kg\n🥈 Eco Master: 5.0kg\n🥇 Planet Guardian: 10.0kg\n\nYou can track your progress toward the next trophy in the 'Green Milestones' section of your profile.";
    }

    return "I've analyzed your query but couldn't find a direct match in my knowledge base. \n\nI can provide deep-dives on: 'Credit Ratios', 'Bin Locations', 'Eco-Impact Stats', or 'Reward Redemptions'. What would you like to explore?";
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setInputValue('');
    setBotTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const reply = getBotReply(userText);
      setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
      setBotTyping(false);
    }, 1200);
  };

  const faqs = [
    {
      q: 'How does the EcoBin recognize if my e-waste is valid?',
      a: 'Each physical EcoBin is built with precise proximity sensors and weight modules connected to an ESP32 microcontroller. The sensors verify that the inserted item contains genuine electrical circuitry and metals. Plastic bottles or paper cups are rejected by the automatic scanner lid.'
    },
    {
      q: 'Can I redeem rewards immediately after recycling?',
      a: 'Yes! As soon as the ESP32 verifies your drop, your credit balance increments in real time. You can navigate directly to the Rewards Store and swap points for benefits. You will instantly get a verification code to display at the cashier.'
    },
    {
      q: 'Are the reward vouchers unique?',
      a: 'Yes, each voucher claimed generates a unique, single-use, 8-digit secure alphanumeric key (e.g. ECB-A8X9K12) in our database. Canteen staff and bookstores can mark codes as claimed on their administrative registers.'
    },
    {
      q: 'Where do I find my e-waste statistics?',
      a: 'Your total recycled weight, aggregate carbon offsets, avoided heavy-metal values, and dynamic charts are visible on your Student Dashboard and Profile tabs.'
    }
  ];

  return (
    <DashboardLayout>
      {/* Header Panel */}
      <div className="text-left mb-8">
        <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
          Support & <span className="text-gradient-eco">AI Companion</span>
        </h2>
        <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500">
          Solve recycling disputes, consult frequently asked questions, or chat with our EcoBot AI.
        </p>
      </div>

      {/* Main Layout: Accordion/Form on Left, AI Chatbot on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left items-start">
        {/* Left Column: FAQs & Contact Form */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* FAQaccordions */}
          <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm">
            <h4 className="font-extrabold text-base text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-emerald-500" />
              <span>Frequently Asked Questions</span>
            </h4>

            <div className="flex flex-col gap-2">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div 
                    key={idx}
                    className="rounded-2xl border border-slate-200/50 dark:border-slate-800/60 overflow-hidden bg-white/30 dark:bg-slate-900/10"
                  >
                    <button
                      onClick={() => toggleFaq(idx)}
                      className="w-full p-4 flex items-center justify-between font-bold text-xs sm:text-sm text-slate-700 dark:text-slate-200 text-left transition-colors hover:bg-slate-500/5 focus:outline-none"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: 'auto' }}
                          exit={{ height: 0 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          <p className="p-4 pt-0 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed border-t border-slate-200/20 dark:border-slate-800/30">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feedback Form */}
          <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm">
            <h4 className="font-extrabold text-base text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-sky-500" />
              <span>Submit General Feedback</span>
            </h4>

            <form onSubmit={handleFeedbackSubmit} className="flex flex-col gap-4">
              {/* Subject */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                  Subject Issue
                </label>
                <input
                  type="text"
                  placeholder="e.g. Canteen code rejected, sensor glitch"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                />
              </div>

              {/* Message */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                  Description Details
                </label>
                <textarea
                  rows={4}
                  placeholder="Provide precise details of your hardware station number or active credits balance discrepancy."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sendingFeedback}
                className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-slate-800 dark:bg-slate-700 text-white font-bold text-xs shadow-md hover:bg-slate-900 dark:hover:bg-slate-600 active:scale-99 transition-all self-end disabled:opacity-50"
              >
                {sendingFeedback ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Submit Feedback</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: AI Chatbot UI Widget */}
        <div className="lg:col-span-1 p-5 rounded-3xl glass-card border border-white/60 dark:border-slate-850 shadow-xl flex flex-col h-[550px]">
          {/* Chat Header */}
          <div className="flex items-center gap-2.5 border-b border-slate-200/50 dark:border-slate-800/60 pb-4 shrink-0 text-left">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-emerald-500 to-eco-400 text-white shadow shadow-emerald-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-1">
                <span>EcoBot AI</span>
                <Sparkles className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              </h4>
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">
                Interactive Assistant
              </span>
            </div>
          </div>

          {/* Chat Bubble Messages Container */}
          <div className="flex-1 overflow-y-auto my-4 pr-1 flex flex-col gap-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                  msg.sender === 'bot'
                    ? 'bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-slate-700 dark:text-slate-300 self-start text-left whitespace-pre-line'
                    : 'bg-gradient-to-r from-emerald-500 to-eco-600 text-white self-end text-left shadow-md shadow-emerald-500/10'
                }`}
              >
                {msg.text}
              </div>
            ))}

            {/* Bouncing Typing dots indicator */}
            {botTyping && (
              <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-3 text-slate-400 self-start text-left flex items-center gap-1 w-16 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            )}
          </div>

          {/* Chat form entry input */}
          <form onSubmit={handleSendMessage} className="mt-auto border-t border-slate-200/50 dark:border-slate-800/60 pt-4 flex gap-2 shrink-0">
            <input
              type="text"
              placeholder="Ask about credits or bin locations..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1 px-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
            />
            <button
              type="submit"
              className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-eco-600 text-white shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ContactSupport;
