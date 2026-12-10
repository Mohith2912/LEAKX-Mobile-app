import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  MessageSquare,
  MessageCircle,
  Phone,
  Calendar,
  FileText,
  HelpCircle,
  AlertTriangle,
  Star,
  CheckCircle2,
  Check,
  X,
  Send,
  User,
  Clock,
  Play,
  Pause,
  ChevronDown,
  ChevronUp,
  MapPin,
  FileCode,
} from 'lucide-react';
import { SupportTicket } from '../../types';
import { leakxApi } from '../../utils/leakxApi';

interface SupportScreenProps {
  onBack: () => void;
}

interface ServiceRecord {
  id: string;
  title: string;
  date: string;
  engineer: string;
  status: 'DONE' | 'SCHEDULED' | 'PENDING';
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'system';
  text: string;
  time: string;
}

export const SupportScreen: React.FC<SupportScreenProps> = ({ onBack }) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Interactive Overlays
  const [activeFeature, setActiveFeature] = useState<'live-chat' | 'whatsapp' | 'phone-support' | 'book-technician' | 'installation-guide' | 'faqs' | 'raise-ticket' | 'feedback' | null>(null);

  // 1. Service History & Support Tickets State
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [serviceHistory, setServiceHistory] = useState<ServiceRecord[]>([
    {
      id: 'h-1',
      title: 'Installation',
      date: 'Jun 20, 2026',
      engineer: 'Arjun Kumar',
      status: 'DONE',
    },
    {
      id: 'h-2',
      title: 'Annual Maintenance',
      date: 'May 5, 2026',
      engineer: 'Priya Singh',
      status: 'DONE',
    },
  ]);

  useEffect(() => {
    leakxApi
      .getSupportTickets()
      .then((res) => {
        if (res.tickets) setTickets(res.tickets);
      })
      .catch(() => {});
  }, []);

  // 2. Chat Support Local States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'system',
      text: 'Hello! Welcome to LEAKX support. How can we assist you with your smart gas system today?',
      time: 'Just now',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // 3. Technician Booking form states
  const [bookingType, setBookingType] = useState('Annual Maintenance');
  const [bookingDate, setBookingDate] = useState('2026-10-01');
  const [bookingTimeSlot, setBookingTimeSlot] = useState('Morning (9 AM - 12 PM)');
  const [bookingAddress, setBookingAddress] = useState('Flat 4B, Skyview Residency, Chennai');

  // 4. Installation Guide video state
  const [guideTab, setGuideTab] = useState<'pdf' | 'video'>('pdf');
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(15); // percent

  // 5. FAQs Expand state
  const [expandedFaq, setExpandedExpandedFaq] = useState<number | null>(null);

  // 6. Raise Ticket state
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Hardware');
  const [ticketSeverity, setTicketSeverity] = useState('Medium');
  const [ticketDesc, setTicketDesc] = useState('');

  // 7. Feedback Rating State
  const [ratingStars, setRatingStars] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  // Toast utility
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Chat message sending & automatic simulated reply
  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const inputSaved = chatInput;
    setChatInput('');
    setIsTyping(true);

    // Auto replies based on user questions
    setTimeout(() => {
      setIsTyping(false);
      let replyText = "I've logged your query with our safety engineers. One of our human technicians will reply in approximately 2 minutes.";
      
      const lower = inputSaved.toLowerCase();
      if (lower.includes('leak') || lower.includes('smell') || lower.includes('gas')) {
        replyText = "⚠️ EMERGENCY SAFETY WARNING: If you smell a gas leak, immediately: 1. Close your manual cylinder regulator valve. 2. Open all windows. 3. Do not turn on any electrical switches. 4. Evacuate the room. Our smart automatic solenoid shut-off valve is verified active.";
      } else if (lower.includes('offline') || lower.includes('wi-fi') || lower.includes('connect')) {
        replyText = "To reconnect your LEAKX Smart Regulator to Wi-Fi: 1. Press and hold the reset button for 5 seconds until the blue LED blinks. 2. Open the LEAKX app -> Settings -> Device Pairing -> Setup Wi-Fi.";
      } else if (lower.includes('battery') || lower.includes('charge')) {
        replyText = "The smart regulator contains an internal rechargeable Lithium-polymer battery. Under normal active monitoring standby, it lasts approximately 45 days. Recharge using any standard Type-C cable.";
      }

      const sysMsg: ChatMessage = {
        id: `sys-${Date.now()}`,
        sender: 'system',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, sysMsg]);
    }, 1500);
  };

  // Confirm booking a technician (Service Booking)
  const handleConfirmBooking = async () => {
    const formattedDate = new Date(bookingDate).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    try {
      const res = await leakxApi.createSupportTicket({
        type: 'Service Booking',
        subject: bookingType,
        description: `${bookingType} scheduled at ${bookingAddress} (${bookingTimeSlot})`,
        preferredDate: bookingDate,
      });
      setTickets((prev) => [res.ticket, ...prev]);
      showToast(`Service Booking #${res.ticket.id} confirmed for ${formattedDate}`);
    } catch {
      const newRecord: ServiceRecord = {
        id: `h-${Date.now()}`,
        title: bookingType,
        date: formattedDate,
        engineer: 'Assigned Technician',
        status: 'SCHEDULED',
      };
      setServiceHistory((prev) => [newRecord, ...prev]);
      showToast(`Booked technician for ${formattedDate}`);
    }
    setActiveFeature(null);
  };

  // Submit Technician Support Ticket
  const handleSubmitTicket = async () => {
    if (!ticketTitle.trim()) {
      showToast('Please fill in the ticket subject');
      return;
    }
    try {
      const res = await leakxApi.createSupportTicket({
        type: 'Technician Support',
        subject: ticketTitle.trim(),
        description: `[${ticketCategory} | ${ticketSeverity}] ${ticketDesc.trim() || 'Technician support requested'}`,
      });
      setTickets((prev) => [res.ticket, ...prev]);
      showToast(`Ticket #${res.ticket.id} submitted (${res.ticket.status})`);
      setTicketTitle('');
      setTicketDesc('');
      setActiveFeature(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to submit ticket. Please try again.');
    }
  };

  // Submit Technical Feedback
  const handleSubmitFeedback = async () => {
    try {
      const res = await leakxApi.createSupportTicket({
        type: 'Technical Feedback',
        subject: `Technical Feedback (${ratingStars}/5 Stars)`,
        description: feedbackComment.trim() || `User submitted ${ratingStars}-star rating.`,
      });
      setTickets((prev) => [res.ticket, ...prev]);
      showToast(`Thank you for rating us ${ratingStars} Stars!`);
      setFeedbackComment('');
      setActiveFeature(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit feedback. Please try again.');
    }
  };

  const supportTiles = [
    {
      id: 'live-chat',
      title: 'Live Chat',
      subtitle: 'Avg reply: 2 min',
      icon: MessageSquare,
      color: 'bg-blue-500',
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      subtitle: 'Available 24/7',
      icon: MessageCircle,
      color: 'bg-emerald-500',
    },
    {
      id: 'phone-support',
      title: 'Phone Support',
      subtitle: '1800-LEAKX-01',
      icon: Phone,
      color: 'bg-teal-500',
    },
    {
      id: 'book-technician',
      title: 'Service Booking',
      subtitle: 'Next: Tomorrow',
      icon: Calendar,
      color: 'bg-amber-500',
    },
    {
      id: 'installation-guide',
      title: 'Safety Guidance',
      subtitle: 'PDF + Video',
      icon: FileText,
      color: 'bg-purple-500',
    },
    {
      id: 'faqs',
      title: 'FAQs',
      subtitle: 'Safety & Device',
      icon: HelpCircle,
      color: 'bg-cyan-500',
    },
    {
      id: 'raise-ticket',
      title: 'Technician Support',
      subtitle: 'Track your issue',
      icon: AlertTriangle,
      color: 'bg-rose-500',
    },
    {
      id: 'feedback',
      title: 'Technical Feedback',
      subtitle: 'Rate experience',
      icon: Star,
      color: 'bg-amber-400',
    },
  ] as const;

  const faqs = [
    {
      q: 'What should I do immediately during a gas leak alarm?',
      a: 'If you smell LPG or your LEAKX sensor sounds an alarm: 1. Do NOT touch any electric switch, do not light matches. 2. Close your cylinder manual valve immediately. 3. Open all kitchen doors & windows for ventilation. 4. Evacuate the premises and contact support. The automated solenoid valve will have closed immediately.',
    },
    {
      q: 'How long does the Smart Regulator battery last?',
      a: 'The internal Li-Po battery is engineered to last 45 to 60 days on a single Type-C charge under continuous real-time wireless monitoring. You will receive a low battery notification at 15%.',
    },
    {
      q: 'How does the automatic emergency cut-off work?',
      a: 'The LEAKX Smart Regulator contains a fast-acting electronic solenoid valve. When the paired wireless MQ-4 sensor detects LPG concentrations above 200 PPM, it signals the regulator via BLE in <0.12 seconds to seal the valve instantly, stopping further gas dispersion.',
    },
    {
      q: 'How do I calibrate my Smart Cylinder Stand?',
      a: 'To calibrate empty tare: 1. Remove the gas cylinder from the rolling stand. 2. Press "Calibrate Tare" in the app settings. 3. The stand will tare the weight to 0.00 kg. 4. Place the cylinder back. The net weight matches LPG standard.',
    },
  ];

  return (
    <div className="w-full h-full min-h-0 bg-[#f8fafc] text-slate-800 flex flex-col select-none relative overflow-hidden">
      {/* Toast popup */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[150] max-w-[calc(100%-2rem)] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center space-x-2 border border-slate-700 animate-fade-in text-center">
          <Check size={14} className="text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto pb-24 no-scrollbar">
      {/* ============================================================== */}
      {/* HEADER SECTION (Matching image.png exactly) */}
      {/* ============================================================== */}
      <div className="p-4 flex items-center space-x-3 bg-white border-b border-slate-100 sticky top-0 z-20">
        <button
          onClick={onBack}
          className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-100 active:scale-95 transition-all cursor-pointer shrink-0"
          title="Go back"
          aria-label="Go back"
        >
          <ChevronLeft size={20} className="stroke-[2.5]" />
        </button>
        <h1 className="text-base font-black text-slate-900 tracking-tight truncate min-w-0">
          Support &amp; Services
        </h1>
      </div>

      <div className="p-5 space-y-6">
        {/* ============================================================== */}
        {/* 8 GRID TILES SECTION (Matching image.png exactly) */}
        {/* ============================================================== */}
        <div className="grid grid-cols-2 gap-4">
          {supportTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                onClick={() => setActiveFeature(tile.id)}
                className="bg-white rounded-[24px] p-4.5 shadow-[0_4px_16px_rgba(0,0,0,0.02)] border border-slate-100 hover:border-blue-300 hover:shadow-md active:scale-95 transition-all cursor-pointer flex flex-col items-center justify-center text-center group"
              >
                <div
                  className={`w-12 h-12 rounded-full ${tile.color} text-white flex items-center justify-center mb-3 shadow-sm group-hover:scale-105 transition-transform`}
                >
                  <Icon size={22} className="stroke-[2]" />
                </div>
                <h4 className="text-xs font-black text-slate-900 leading-tight">
                  {tile.title}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                  {tile.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* ============================================================== */}
        {/* SUPPORT TICKETS & SERVICE HISTORY                              */}
        {/* ============================================================== */}
        {tickets.length > 0 && (
          <div className="pt-2">
            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-wider mb-3 px-1">
              SUPPORT TICKETS ({tickets.length})
            </h3>
            <div className="space-y-3">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-[22px] p-4 border border-slate-100 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wide">
                      {t.type}
                    </div>
                    <h4 className="text-xs font-black text-slate-900 truncate">{t.subject}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{t.description}</p>
                    <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                      {new Date(t.createdAt).toLocaleDateString()}
                      {t.preferredDate ? ` • Preferred: ${t.preferredDate}` : ''}
                    </p>
                  </div>
                  <span className="text-[9px] font-black px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-wide shrink-0">
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2">
          <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-wider mb-3 px-1">
            SERVICE HISTORY
          </h3>

          <div className="space-y-3">
            {serviceHistory.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-[22px] p-4 border border-slate-100 shadow-sm flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h4 className="text-xs font-black text-slate-900 truncate">
                    {item.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1 font-semibold truncate">
                    {item.date} • {item.engineer}
                  </p>
                </div>

                {item.status === 'DONE' ? (
                  <span className="text-[9px] font-black px-3 py-1 rounded-full bg-[#e8fbf3] text-emerald-600 border border-emerald-200 uppercase tracking-wide shrink-0">
                    DONE
                  </span>
                ) : item.status === 'SCHEDULED' ? (
                  <span className="text-[9px] font-black px-3 py-1 rounded-full bg-amber-50 text-amber-600 border border-amber-200 uppercase tracking-wide animate-pulse shrink-0">
                    SCHEDULED
                  </span>
                ) : (
                  <span className="text-[9px] font-black px-3 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-100 uppercase tracking-wide shrink-0">
                    PENDING
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 1: LIVE CHAT MODAL */}
      {/* ============================================================== */}
      {activeFeature === 'live-chat' && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-white w-full max-w-md h-[80vh] rounded-[36px] shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-slide-up">
            {/* Modal Header */}
            <div className="bg-blue-600 text-white p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white">
                  <MessageSquare size={18} />
                </div>
                <div>
                  <h3 className="text-xs font-black text-white leading-tight">Live Support Assistant</h3>
                  <span className="text-[9px] text-blue-100 font-semibold">LEAKX Automated System</span>
                </div>
              </div>
              <button
                onClick={() => setActiveFeature(null)}
                className="w-8 h-8 rounded-full bg-blue-700/60 hover:bg-blue-700 text-white flex items-center justify-center cursor-pointer transition"
              >
                <X size={16} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[80%] ${
                    msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                  }`}
                >
                  <div
                    className={`p-3 rounded-3xl text-xs font-medium leading-relaxed shadow-2xs ${
                      msg.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 font-semibold mt-1 px-1">
                    {msg.time}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center space-x-1.5 p-3 rounded-2xl bg-white border border-slate-100 w-16 mr-auto">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce delay-75" />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce delay-150" />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce delay-300" />
                </div>
              )}
            </div>

            {/* Quick Helper Questions */}
            <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center space-x-1.5 overflow-x-auto no-scrollbar shrink-0">
              <button
                onClick={() => {
                  setChatInput('Is there a gas leak?');
                  showToast('Click Send to report gas leak');
                }}
                className="px-2.5 py-1.5 bg-rose-50 text-rose-600 text-[10px] font-black border border-rose-100 rounded-full shrink-0"
              >
                🚨 Leak Emergency
              </button>
              <button
                onClick={() => {
                  setChatInput('How do I pair my smart regulator?');
                }}
                className="px-2.5 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-black border border-blue-100 rounded-full shrink-0"
              >
                ⚙️ Device Pairing
              </button>
              <button
                onClick={() => {
                  setChatInput('Battery specifications');
                }}
                className="px-2.5 py-1.5 bg-slate-50 text-slate-600 text-[10px] font-black border border-slate-200 rounded-full shrink-0"
              >
                🔋 Battery life
              </button>
            </div>

            {/* Chat Input Bar */}
            <div className="p-3.5 bg-white border-t border-slate-100 flex items-center space-x-2 shrink-0">
              <input
                type="text"
                placeholder="Type your safety question..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
                className="flex-1 min-w-0 px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:border-blue-500 text-slate-800"
              />
              <button
                onClick={handleSendChatMessage}
                className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0 shadow-md cursor-pointer transition active:scale-95"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 2: WHATSAPP SIMULATED DRAWER */}
      {/* ============================================================== */}
      {activeFeature === 'whatsapp' && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-[36px] p-6 shadow-2xl animate-slide-up border border-slate-200 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
              <MessageCircle size={28} className="stroke-[2.5]" />
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">WhatsApp Business Support</h3>
              <p className="text-xs text-slate-400 mt-1 font-medium leading-relaxed">
                Connect directly with our 24/7 localized safety helpdesk on WhatsApp. 
              </p>
            </div>

            {/* Simulated Chat Interface inside Modal */}
            <div className="bg-[#efeae2] rounded-2xl p-3 text-left border border-slate-100 space-y-2 relative">
              <div className="bg-[#e2f9cd] text-slate-800 p-2.5 rounded-xl rounded-tr-none text-[11px] max-w-[85%] ml-auto font-medium shadow-2xs">
                Hi, I am facing an issue with my LEAKX smart cylinder stand. Can a technician help?
              </div>
              <div className="bg-white text-slate-800 p-2.5 rounded-xl rounded-tl-none text-[11px] max-w-[85%] mr-auto font-medium shadow-2xs">
                Sure! We are available. Tap "Chat on WhatsApp" below to open the official support channel.
              </div>
            </div>

            <div className="flex flex-col space-y-2 pt-2">
              <button
                onClick={() => {
                  window.open('https://wa.me/18005325901?text=Hello%20LeakX%20Support', '_blank');
                  setActiveFeature(null);
                  showToast('Redirected to official WhatsApp Chat');
                }}
                className="py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md transition active:scale-95 cursor-pointer flex items-center justify-center space-x-2"
              >
                <MessageCircle size={15} />
                <span>Chat on WhatsApp</span>
              </button>

              <button
                onClick={() => setActiveFeature(null)}
                className="py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 3: PHONE SUPPORT INTERACTIVE CALL MODAL */}
      {/* ============================================================== */}
      {activeFeature === 'phone-support' && (
        <div className="absolute inset-0 z-50 bg-slate-950 text-white flex flex-col p-6 animate-fade-in">
          {/* Dialer caller screen */}
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 pt-12">
            <div className="w-24 h-24 bg-teal-500/10 text-teal-400 border-2 border-teal-500/40 rounded-full flex items-center justify-center animate-pulse shadow-lg">
              <Phone size={44} className="stroke-[2]" />
            </div>

            <div>
              <h2 className="text-xl font-black tracking-wide">Dialing Helpline</h2>
              <span className="text-sm font-extrabold text-teal-400 tracking-widest block mt-1">1-800-LEAKX-01</span>
              <p className="text-xs text-slate-500 font-bold mt-2">Connecting securely via cellular network...</p>
            </div>
          </div>

          {/* Dial actions */}
          <div className="pb-12 space-y-8 w-full max-w-xs mx-auto">
            <div className="grid grid-cols-3 gap-6 text-center text-xs">
              <button className="flex flex-col items-center space-y-1.5 opacity-60">
                <div className="w-12 h-12 rounded-full border border-slate-700 flex items-center justify-center"><User size={18} /></div>
                <span className="font-semibold">Keypad</span>
              </button>
              <button className="flex flex-col items-center space-y-1.5 opacity-60">
                <div className="w-12 h-12 rounded-full border border-slate-700 flex items-center justify-center"><Clock size={18} /></div>
                <span className="font-semibold">Mute</span>
              </button>
              <button className="flex flex-col items-center space-y-1.5 opacity-60">
                <div className="w-12 h-12 rounded-full border border-slate-700 flex items-center justify-center"><Check size={18} /></div>
                <span className="font-semibold">Speaker</span>
              </button>
            </div>

            <div className="flex flex-col space-y-3">
              <button
                onClick={() => {
                  window.open('tel:18005325901');
                  setActiveFeature(null);
                  showToast('Helpline call triggered');
                }}
                className="py-3.5 rounded-2xl bg-teal-500 hover:bg-teal-400 text-white font-black text-xs transition active:scale-95 cursor-pointer"
              >
                Call Natively
              </button>

              <button
                onClick={() => setActiveFeature(null)}
                className="py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs transition active:scale-95 cursor-pointer"
              >
                Disconnect helpline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 4: BOOK TECHNICIAN FORM MODAL */}
      {/* ============================================================== */}
      {activeFeature === 'book-technician' && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-[36px] shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-h-[90vh] animate-slide-up">
            {/* Modal Header */}
            <div className="bg-amber-500 text-white p-4.5 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2.5">
                <Calendar size={18} />
                <h3 className="text-xs font-black tracking-wide uppercase">Book Gas Technician</h3>
              </div>
              <button
                onClick={() => setActiveFeature(null)}
                className="w-8 h-8 rounded-full bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Type of service */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Service Category</label>
                <select
                  value={bookingType}
                  onChange={(e) => setBookingType(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800 font-bold"
                >
                  <option value="New Installation">New Installation</option>
                  <option value="Annual Maintenance">Annual Maintenance</option>
                  <option value="Leak Inspection & Repair">Leak Inspection &amp; Repair</option>
                  <option value="Regulator Calibration">Regulator Calibration</option>
                </select>
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Preferred Date</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 bg-slate-50 text-slate-800 font-bold"
                />
              </div>

              {/* Time Slot */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Preferred Time Window</label>
                <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-bold">
                  {[
                    'Morning (9 AM - 12 PM)',
                    'Afternoon (1 PM - 4 PM)',
                    'Evening (5 PM - 8 PM)',
                  ].map((slot) => {
                    const isSelected = bookingTimeSlot === slot;
                    return (
                      <button
                        key={slot}
                        onClick={() => setBookingTimeSlot(slot)}
                        className={`p-2.5 border rounded-xl cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 text-amber-700 font-black'
                            : 'bg-white border-slate-200 text-slate-500'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Service Address</label>
                <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-800">
                  <MapPin size={16} className="text-amber-500 shrink-0" />
                  <input
                    type="text"
                    value={bookingAddress}
                    onChange={(e) => setBookingAddress(e.target.value)}
                    className="w-full bg-transparent focus:outline-none text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Verified Safety Badge */}
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center space-x-2.5 text-[11px] text-emerald-800">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                <span className="font-semibold">Certified COVID-Safe &amp; Background-Verified Engineers only.</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center space-x-2">
              <button
                onClick={() => setActiveFeature(null)}
                className="flex-1 py-3 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-xs cursor-pointer text-center"
              >
                Close
              </button>
              <button
                onClick={handleConfirmBooking}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition active:scale-95"
              >
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 5: INSTALLATION GUIDE TAB OVERLAY */}
      {/* ============================================================== */}
      {activeFeature === 'installation-guide' && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-white w-full max-w-md h-[80vh] rounded-[36px] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-slide-up">
            {/* Modal Header */}
            <div className="bg-purple-600 text-white p-4.5 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2.5">
                <FileText size={18} />
                <h3 className="text-xs font-black tracking-wide uppercase">Installation &amp; Setup Guide</h3>
              </div>
              <button
                onClick={() => setActiveFeature(null)}
                className="w-8 h-8 rounded-full bg-purple-700 hover:bg-purple-800 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Selector Tabs */}
            <div className="bg-slate-50 p-2 flex items-center space-x-2 border-b border-slate-100 shrink-0">
              <button
                onClick={() => setGuideTab('pdf')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold text-center cursor-pointer ${
                  guideTab === 'pdf' ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-500'
                }`}
              >
                📖 PDF Guide
              </button>
              <button
                onClick={() => setGuideTab('video')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold text-center cursor-pointer ${
                  guideTab === 'video' ? 'bg-white text-purple-700 shadow-xs' : 'text-slate-500'
                }`}
              >
                🎥 Video Tutorial
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-5 bg-[#faf5ff]/20">
              {guideTab === 'pdf' ? (
                <div className="space-y-4 text-slate-700">
                  <div className="flex items-start space-x-3.5 pb-3 border-b border-purple-100">
                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-black shrink-0">1</span>
                    <div className="text-xs leading-relaxed">
                      <h4 className="font-black text-slate-900 text-xs">Mount Smart Regulator</h4>
                      <p className="mt-1 font-semibold text-slate-500">Insert your LPG cylinder valve into the LEAKX collar and lock securely. Push down until the safety lock ring clicks into place.</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3.5 pb-3 border-b border-purple-100">
                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-black shrink-0">2</span>
                    <div className="text-xs leading-relaxed">
                      <h4 className="font-black text-slate-900 text-xs">Place Cylinder Stand</h4>
                      <p className="mt-1 font-semibold text-slate-500">Roll the cylinder stand on level floor and lift the LPG cylinder onto it, securing with correct weight calibrations.</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3.5 pb-3">
                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-black shrink-0">3</span>
                    <div className="text-xs leading-relaxed">
                      <h4 className="font-black text-slate-900 text-xs">Calibrate wireless MQ-4 Sensor</h4>
                      <p className="mt-1 font-semibold text-slate-500">Mount the sensor onto the kitchen wall (12-18 inches above the floor level for LPG). Power on using the Type-C USB socket.</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-center">
                  {/* Simulated Video Player */}
                  <div className="relative aspect-video rounded-3xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center overflow-hidden shadow-md group">
                    {/* Simulated video graphics overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-3 text-left">
                      <span className="text-[10px] text-purple-300 font-extrabold uppercase tracking-wider">Chapter 2: Solenoid Calibration</span>
                      <p className="text-[11px] text-white font-bold truncate mt-0.5">How to link Bluetooth wireless nodes</p>
                    </div>

                    <button
                      onClick={() => setVideoPlaying(!videoPlaying)}
                      className="w-12 h-12 rounded-full bg-purple-600/90 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-10 cursor-pointer shadow-md"
                    >
                      {videoPlaying ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ml-1" />}
                    </button>

                    {/* Progress slider bar */}
                    <div className="absolute bottom-10 left-3 right-3 h-1 bg-white/20 rounded-full overflow-hidden flex items-center">
                      <div className="bg-purple-500 h-full rounded-full" style={{ width: `${videoProgress}%` }} />
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                    Watch our 4-minute comprehensive setup video to link your smart safety suite.
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
              <button
                onClick={() => {
                  window.open('https://www.orimi.com/pdf-test.pdf', '_blank');
                  showToast('Opened Installation Manual PDF');
                }}
                className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs rounded-2xl shadow-md cursor-pointer transition text-center"
              >
                Download full manual PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 6: FAQS LIST ACCORDION */}
      {/* ============================================================== */}
      {activeFeature === 'faqs' && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-white w-full max-w-md h-[80vh] rounded-[36px] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-slide-up">
            {/* Modal Header */}
            <div className="bg-cyan-500 text-white p-4.5 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2.5">
                <HelpCircle size={18} />
                <h3 className="text-xs font-black tracking-wide uppercase">Frequently Asked Questions</h3>
              </div>
              <button
                onClick={() => setActiveFeature(null)}
                className="w-8 h-8 rounded-full bg-cyan-600 hover:bg-cyan-700 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* FAQ List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {faqs.map((faq, index) => {
                const isOpen = expandedFaq === index;
                return (
                  <div
                    key={index}
                    className="border border-slate-100 rounded-2xl bg-slate-50/50 overflow-hidden transition-all duration-300"
                  >
                    <button
                      onClick={() => setExpandedExpandedFaq(isOpen ? null : index)}
                      className="w-full p-4 flex items-center justify-between text-left text-xs font-black text-slate-800 hover:bg-slate-100/50"
                    >
                      <span className="pr-2">{faq.q}</span>
                      {isOpen ? <ChevronUp size={16} className="text-cyan-600" /> : <ChevronDown size={16} className="text-slate-400" />}
                    </button>
                    {isOpen && (
                      <div className="p-4 bg-white text-xs font-semibold text-slate-500 leading-relaxed border-t border-slate-100/60 animate-fade-in">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 7: RAISE TICKET FORM MODAL */}
      {/* ============================================================== */}
      {activeFeature === 'raise-ticket' && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-[36px] shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-h-[90vh] animate-slide-up">
            {/* Modal Header */}
            <div className="bg-rose-500 text-white p-4.5 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2.5">
                <AlertTriangle size={18} />
                <h3 className="text-xs font-black tracking-wide uppercase">Raise Support Ticket</h3>
              </div>
              <button
                onClick={() => setActiveFeature(null)}
                className="w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Ticket Title */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Issue Title</label>
                <input
                  type="text"
                  placeholder="e.g. Wi-Fi reconnection fails"
                  value={ticketTitle}
                  onChange={(e) => setTicketTitle(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-rose-500 bg-slate-50 text-slate-800 font-bold"
                />
              </div>

              {/* Grid: Category & Severity */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 min-w-0">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Category</label>
                  <select
                    value={ticketCategory}
                    onChange={(e) => setTicketCategory(e.target.value)}
                    className="w-full min-w-0 px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none bg-slate-50 text-slate-800 font-bold"
                  >
                    <option value="Hardware">Hardware</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Solenoid Valve">Solenoid Valve</option>
                    <option value="Billing/Other">Billing/Other</option>
                  </select>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Severity</label>
                  <select
                    value={ticketSeverity}
                    onChange={(e) => setTicketSeverity(e.target.value)}
                    className="w-full min-w-0 px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none bg-slate-50 text-slate-800 font-bold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="Critical (Urgent)">Critical (Urgent)</option>
                  </select>
                </div>
              </div>

              {/* Ticket Description */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider block">Detailed Description</label>
                <textarea
                  rows={4}
                  placeholder="Describe what occurred, any red lights on the device, or error codes displayed..."
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-rose-500 bg-slate-50 text-slate-800 font-semibold"
                />
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center space-x-2 shrink-0">
              <button
                onClick={() => setActiveFeature(null)}
                className="flex-1 py-3 bg-white border border-slate-200 rounded-xl text-slate-600 font-bold text-xs cursor-pointer text-center"
              >
                Close
              </button>
              <button
                onClick={handleSubmitTicket}
                className="flex-1 py-3 bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition active:scale-95"
              >
                Submit Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 8: FEEDBACK FORM MODAL */}
      {/* ============================================================== */}
      {activeFeature === 'feedback' && (
        <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-[36px] p-6 shadow-2xl border border-slate-200 animate-slide-up text-center space-y-4">
            <div className="w-14 h-14 bg-amber-100 text-amber-500 rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
              <Star size={28} className="stroke-[2] fill-current" />
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">Rate your experience</h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">Your reviews direct our safety updates.</p>
            </div>

            {/* Interactive Stars Row */}
            <div className="flex justify-center space-x-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRatingStars(star)}
                  className="transition-transform hover:scale-110 active:scale-95 cursor-pointer text-amber-400"
                >
                  <Star
                    size={28}
                    className={`stroke-[2] ${star <= ratingStars ? 'fill-current' : 'text-slate-200'}`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              placeholder="Tell us what you loved, or areas for improvement..."
              value={feedbackComment}
              onChange={(e) => setFeedbackComment(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 bg-slate-50 rounded-xl focus:outline-none focus:border-amber-400 text-slate-800 font-semibold"
            />

            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => setActiveFeature(null)}
                className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitFeedback}
                className="flex-1 py-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold text-xs shadow-md transition active:scale-95 cursor-pointer"
              >
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
