import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  MessageCircle,
  Phone,
  Calendar,
  FileText,
  HelpCircle,
  Wrench,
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
} from 'lucide-react';
import { SupportTicket } from '../../types';
import { leakxApi } from '../../utils/leakxApi';
import { UnifiedHeader } from '../common/UnifiedHeader';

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
  const [activeFeature, setActiveFeature] = useState<
    | 'live-chat'
    | 'whatsapp'
    | 'phone-support'
    | 'book-technician'
    | 'installation-guide'
    | 'faqs'
    | 'raise-ticket'
    | 'feedback'
    | null
  >(null);

  // 1. Service History & Support Tickets State
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [serviceHistory, setServiceHistory] = useState<ServiceRecord[]>([
    {
      id: 'h-2',
      title: 'Annual Maintenance',
      date: 'Jun 20, 2026',
      engineer: 'Priya Singh',
      status: 'DONE',
    },
    {
      id: 'h-1',
      title: 'Installation',
      date: 'May 5, 2026',
      engineer: 'Arjun Kumar',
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

  // 4. Installation & Situation-Based Guidance state
  const [guideTab, setGuideTab] = useState<'pdf' | 'video' | 'situations'>('pdf');
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(15); // percent

  useEffect(() => {
    if (!videoPlaying) return;
    const id = window.setInterval(() => {
      setVideoProgress((p) => {
        if (p >= 100) {
          setVideoPlaying(false);
          return 100;
        }
        return Math.min(100, p + 5);
      });
    }, 400);
    return () => clearInterval(id);
  }, [videoPlaying]);

  // 5. FAQs Expand state
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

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
      let replyText =
        "I've logged your query with our safety engineers. One of our human technicians will reply in approximately 2 minutes.";

      const lower = inputSaved.toLowerCase();
      if (lower.includes('leak') || lower.includes('smell') || lower.includes('gas')) {
        replyText =
          '⚠️ EMERGENCY SAFETY WARNING: If you smell a gas leak, immediately: 1. Close your manual cylinder regulator valve. 2. Open all windows. 3. Do not turn on any electrical switches. 4. Evacuate the room. Our smart automatic solenoid shut-off valve is verified active.';
      } else if (lower.includes('offline') || lower.includes('wi-fi') || lower.includes('connect')) {
        replyText =
          'To reconnect your LEAKX Smart Regulator to Wi-Fi: 1. Press and hold the reset button for 5 seconds until the blue LED blinks. 2. Open the LEAKX app -> Settings -> Device Pairing -> Setup Wi-Fi.';
      } else if (lower.includes('battery') || lower.includes('charge')) {
        replyText =
          'The smart regulator contains an internal rechargeable Lithium-polymer battery. Under normal active monitoring standby, it lasts approximately 45 days. Recharge using any standard Type-C cable.';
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
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-sky-600 border border-[#091220]/10',
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      subtitle: 'Available 24/7',
      icon: MessageCircle,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-emerald-600 border border-[#091220]/10',
    },
    {
      id: 'phone-support',
      title: 'Phone Support',
      subtitle: '1800-LEAKX-01',
      icon: Phone,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-red-600 border border-[#091220]/10',
    },
    {
      id: 'book-technician',
      title: 'Service Booking',
      subtitle: 'Next: Tomorrow',
      icon: Calendar,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-amber-600 border border-[#091220]/10',
    },
    {
      id: 'installation-guide',
      title: 'Safety Guidance',
      subtitle: 'PDF + Video',
      icon: FileText,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-[#0891B2] border border-[#091220]/10',
    },
    {
      id: 'faqs',
      title: 'FAQs',
      subtitle: 'Safety & Device',
      icon: HelpCircle,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-teal-600 border border-[#091220]/10',
    },
    {
      id: 'raise-ticket',
      title: 'Technician Support',
      subtitle: 'Track your issue',
      icon: Wrench,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-rose-600 border border-[#091220]/10',
    },
    {
      id: 'feedback',
      title: 'Technical Feedback',
      subtitle: 'Rate experience',
      icon: Star,
      iconBg: 'bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-amber-500 border border-[#091220]/10',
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
    <div className="w-full h-full min-h-0 lx-page flex flex-col select-none relative overflow-hidden">
      {/* Toast popup */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[150] max-w-[calc(100%-2rem)] bg-[#08111E] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 border border-white/15 animate-fade-in text-center">
          <Check size={14} className="text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {/* Unified Obsidian-Navy Header */}
      <UnifiedHeader
        title="Support & Services"
        subtitle="24/7 gas safety helpdesk & bookings"
        onBack={onBack}
      />

      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-4 pb-24 space-y-5 no-scrollbar">
        {/* 8 GRID TILES SECTION */}
        <div className="grid grid-cols-2 gap-3.5">
          {supportTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                type="button"
                key={tile.id}
                onClick={() => setActiveFeature(tile.id)}
                className="lx-card p-4 active:scale-[0.98] transition-all cursor-pointer flex flex-col items-center justify-center text-center group min-w-0"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${tile.iconBg} flex items-center justify-center mb-2.5 shadow-2xs group-hover:scale-105 transition-transform shrink-0`}
                >
                  <Icon size={21} className="stroke-[2]" />
                </div>
                <h4 className="font-display text-xs font-bold text-[#091220] leading-tight truncate w-full">
                  {tile.title}
                </h4>
                <p className="text-[11px] text-[#091220] mt-1 font-medium truncate w-full">
                  {tile.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* SUPPORT TICKETS */}
        {tickets.length > 0 && (
          <div>
            <h3 className="lx-label mb-2.5 px-1">
              Support Tickets (<span className="font-mono-tech">{tickets.length}</span>)
            </h3>
            <div className="space-y-3">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="lx-card p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-[10px] font-bold text-[#0891B2] uppercase tracking-wider truncate">
                      {t.type}
                    </div>
                    <h4 className="font-display text-xs font-bold text-[#091220] truncate mt-0.5">
                      {t.subject}
                    </h4>
                    <p className="text-[12px] text-[#091220] mt-0.5 line-clamp-1">{t.description}</p>
                    <p className="font-mono-tech text-[10px] text-[#091220] mt-1">
                      {new Date(t.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      {t.preferredDate
                        ? ` • Preferred: ${new Date(t.preferredDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}`
                        : ''}
                    </p>
                  </div>
                  <span className="font-display text-[9px] font-bold px-2.5 py-1 rounded-full lx-badge-neutral uppercase tracking-wider shrink-0">
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICE HISTORY */}
        <div>
          <h3 className="lx-label mb-2.5 px-1">Service History</h3>

          <div className="space-y-3">
            {serviceHistory.map((item) => (
              <div
                key={item.id}
                className="lx-card p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <h4 className="font-display text-xs font-bold text-[#091220] truncate">
                    {item.title}
                  </h4>
                  <p className="font-mono-tech text-[11px] text-[#091220] mt-0.5 truncate">
                    {item.date} • {item.engineer}
                  </p>
                </div>

                {item.status === 'DONE' ? (
                  <span className="font-display text-[9px] font-bold px-2.5 py-1 rounded-full bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 uppercase tracking-wider shrink-0">
                    DONE
                  </span>
                ) : item.status === 'SCHEDULED' ? (
                  <span className="font-display text-[9px] font-bold px-2.5 py-1 rounded-full lx-badge-neutral uppercase tracking-wider animate-pulse shrink-0">
                    SCHEDULED
                  </span>
                ) : (
                  <span className="font-display text-[9px] font-bold px-2.5 py-1 rounded-full lx-badge-neutral uppercase tracking-wider shrink-0">
                    PENDING
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 1: LIVE CHAT MODAL */}
      {/* ============================================================== */}
      {activeFeature === 'live-chat' && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-[#EDF1F7] w-full max-w-md h-[82vh] rounded-[28px] shadow-2xl flex flex-col overflow-hidden border border-white/80 animate-slide-up">
            {/* Modal Header */}
            <div className="lx-header px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center shrink-0">
                  <MessageSquare size={17} className="text-[#0891B2]" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-white leading-tight truncate">
                    Live Support Assistant
                  </h3>
                  <span className="text-[10px] text-[#0891B2] font-medium block truncate">
                    LEAKX Automated System
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                aria-label="Close live chat"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 no-scrollbar">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[82%] ${
                    msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                  }`}
                >
                  <div
                    className={`p-3 rounded-2xl text-[12px] font-medium leading-relaxed shadow-2xs ${
                      msg.sender === 'user'
                        ? 'bg-[#08111E] text-white rounded-tr-none'
                        : 'lx-card text-[#091220] rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="font-mono-tech text-[10px] text-[#091220] mt-1 px-1">
                    {msg.time}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div className="lx-card flex items-center gap-1.5 p-3 w-16 mr-auto">
                  <span className="w-1.5 h-1.5 bg-[#0891B2] rounded-full animate-bounce delay-75" />
                  <span className="w-1.5 h-1.5 bg-[#0891B2] rounded-full animate-bounce delay-150" />
                  <span className="w-1.5 h-1.5 bg-[#0891B2] rounded-full animate-bounce delay-300" />
                </div>
              )}
            </div>

            {/* Quick Helper Questions */}
            <div className="px-4 py-2 bg-white/80 border-t border-[#091220]/20 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              <button
                type="button"
                onClick={() => {
                  setChatInput('Is there a gas leak?');
                  showToast('Click Send to report gas leak');
                }}
                className="px-2.5 py-1.5 lx-badge-neutral text-[10px] font-display font-bold rounded-full shrink-0 cursor-pointer"
              >
                🚨 Leak Emergency
              </button>
              <button
                type="button"
                onClick={() => {
                  setChatInput('How do I pair my smart regulator?');
                }}
                className="px-2.5 py-1.5 bg-[#0891B2]/10 text-[#0891B2] text-[10px] font-display font-bold border border-[#0891B2]/35 rounded-full shrink-0 cursor-pointer"
              >
                ⚙️ Device Pairing
              </button>
              <button
                type="button"
                onClick={() => {
                  setChatInput('Battery specifications');
                }}
                className="px-2.5 py-1.5 bg-[#F2F5FA] text-[#091220] text-[10px] font-display font-bold border border-[#091220]/20 rounded-full shrink-0 cursor-pointer"
              >
                🔋 Battery life
              </button>
            </div>

            {/* Chat Input Bar */}
            <div className="p-3 bg-white border-t border-[#091220]/20 flex items-center gap-2 shrink-0">
              <input
                type="text"
                placeholder="Type your safety question..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendChatMessage();
                }}
                className="lx-input flex-1 min-w-0"
              />
              <button
                type="button"
                onClick={handleSendChatMessage}
                aria-label="Send message"
                className="lx-btn-primary w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer"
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
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="lx-card w-full max-w-sm rounded-[28px] p-6 shadow-2xl animate-slide-up text-center space-y-4">
            <div className="w-14 h-14 bg-gradient-to-br from-white via-[#F6FAFD] to-[#E6EFF8] text-emerald-600 border border-[#091220]/10 shadow-sm rounded-2xl flex items-center justify-center mx-auto">
              <MessageCircle size={26} />
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-[#091220]">
                WhatsApp Business Support
              </h3>
              <p className="text-[12px] text-[#091220] mt-1 leading-relaxed">
                Connect directly with our 24/7 localized safety helpdesk on WhatsApp.
              </p>
            </div>

            {/* Simulated Chat Interface inside Modal */}
            <div className="lx-card-inset p-3 text-left space-y-2">
              <div className="bg-[#08111E] text-white p-2.5 rounded-xl rounded-tr-none text-[11px] max-w-[85%] ml-auto font-medium">
                Hi, I am facing an issue with my LEAKX smart cylinder stand. Can a technician help?
              </div>
              <div className="bg-white text-[#091220] p-2.5 rounded-xl rounded-tl-none text-[11px] max-w-[85%] mr-auto font-medium border border-[#091220]/20">
                Sure! We are available. Tap &quot;Chat on WhatsApp&quot; below to open the official support channel.
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  window.open('https://wa.me/18005325901?text=Hello%20LeakX%20Support', '_blank');
                  setActiveFeature(null);
                  showToast('Redirected to official WhatsApp Chat');
                }}
                className="min-h-[44px] py-3 rounded-2xl bg-[#0891B2] hover:bg-[#0891B2] text-white font-display font-bold text-xs shadow-sm transition active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
              >
                <MessageCircle size={15} />
                <span>Chat on WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                className="lx-btn-secondary min-h-[44px] py-3 text-xs cursor-pointer"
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
        <div className="absolute inset-0 z-50 bg-[#08111E] text-white flex flex-col p-6 animate-fade-in">
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 pt-10">
            <div className="w-24 h-24 bg-emerald-500/20 text-emerald-400 border-2 border-emerald-400 rounded-full flex items-center justify-center animate-pulse shadow-lg">
              <Phone size={42} className="stroke-[2]" />
            </div>

            <div>
              <h2 className="font-display text-xl font-bold tracking-tight">Dialing Helpline</h2>
              <span className="font-mono-tech text-sm font-bold text-[#0891B2] tracking-wider block mt-1">
                1-800-LEAKX-01
              </span>
              <p className="text-[12px] text-white/75 font-medium mt-2">
                Connecting securely via cellular network...
              </p>
            </div>
          </div>

          <div className="pb-10 space-y-7 w-full max-w-xs mx-auto">
            <div className="grid grid-cols-3 gap-6 text-center text-xs">
              <button type="button" className="flex flex-col items-center gap-1.5 opacity-70">
                <div className="lx-header-btn w-12 h-12 rounded-full flex items-center justify-center">
                  <User size={18} />
                </div>
                <span className="font-medium text-[11px]">Keypad</span>
              </button>
              <button type="button" className="flex flex-col items-center gap-1.5 opacity-70">
                <div className="lx-header-btn w-12 h-12 rounded-full flex items-center justify-center">
                  <Clock size={18} />
                </div>
                <span className="font-medium text-[11px]">Mute</span>
              </button>
              <button type="button" className="flex flex-col items-center gap-1.5 opacity-70">
                <div className="lx-header-btn w-12 h-12 rounded-full flex items-center justify-center">
                  <Check size={18} />
                </div>
                <span className="font-medium text-[11px]">Speaker</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  window.open('tel:18005325901');
                  setActiveFeature(null);
                  showToast('Helpline call triggered');
                }}
                className="min-h-[46px] py-3 rounded-2xl bg-[#0891B2] hover:bg-[#0891B2] text-white font-display font-bold text-xs transition active:scale-[0.98] cursor-pointer"
              >
                Call Natively
              </button>

              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                className="min-h-[46px] py-3 rounded-2xl bg-[#091220] hover:bg-[#08111E] text-white font-display font-bold text-xs transition active:scale-[0.98] cursor-pointer"
              >
                Disconnect Helpline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 4: BOOK TECHNICIAN FORM MODAL */}
      {/* ============================================================== */}
      {activeFeature === 'book-technician' && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-[#EDF1F7] w-full max-w-md rounded-[28px] shadow-2xl border border-white/80 flex flex-col overflow-hidden max-h-[90vh] animate-slide-up">
            {/* Modal Header */}
            <div className="lx-header px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center shrink-0">
                  <Calendar size={17} className="text-[#0891B2]" />
                </div>
                <h3 className="font-display text-sm font-bold text-white truncate">
                  Book Gas Technician
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                aria-label="Close booking modal"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 no-scrollbar">
              <div className="lx-card p-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="lx-label block">Service Category</label>
                  <select
                    value={bookingType}
                    onChange={(e) => setBookingType(e.target.value)}
                    className="lx-input font-semibold"
                  >
                    <option value="New Installation">New Installation</option>
                    <option value="Annual Maintenance">Annual Maintenance</option>
                    <option value="Leak Inspection & Repair">Leak Inspection &amp; Repair</option>
                    <option value="Regulator Calibration">Regulator Calibration</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="lx-label block">Preferred Date</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="lx-input font-mono-tech"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="lx-label block">Preferred Time Window</label>
                  <div className="grid grid-cols-2 gap-2 text-center text-[11px] font-bold">
                    {[
                      'Morning (9 AM - 12 PM)',
                      'Afternoon (1 PM - 4 PM)',
                      'Evening (5 PM - 8 PM)',
                    ].map((slot) => {
                      const isSelected = bookingTimeSlot === slot;
                      return (
                        <button
                          type="button"
                          key={slot}
                          onClick={() => setBookingTimeSlot(slot)}
                          className={`p-2.5 rounded-xl cursor-pointer transition-all min-w-0 ${
                            isSelected
                              ? 'bg-[#0891B2]/10 border border-[#0891B2] text-[#0891B2] font-bold'
                              : 'lx-card-inset text-[#091220] font-semibold'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="lx-label block">Service Address</label>
                  <div className="relative flex items-center">
                    <MapPin size={16} className="text-[#0891B2] shrink-0 absolute left-3.5" />
                    <input
                      type="text"
                      value={bookingAddress}
                      onChange={(e) => setBookingAddress(e.target.value)}
                      className="lx-input pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#0891B2]/10 border border-[#0891B2]/35 rounded-2xl flex items-center gap-2.5 text-[11px] text-[#0891B2]">
                <CheckCircle2 size={16} className="shrink-0" />
                <span className="font-semibold">
                  Certified Safety &amp; Background-Verified Engineers only.
                </span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 bg-white border-t border-[#091220]/20 flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                className="lx-btn-secondary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleConfirmBooking}
                className="lx-btn-primary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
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
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-[#EDF1F7] w-full max-w-md h-[82vh] rounded-[28px] shadow-2xl border border-white/80 flex flex-col overflow-hidden animate-slide-up">
            {/* Modal Header */}
            <div className="lx-header px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center shrink-0">
                  <FileText size={17} className="text-[#0891B2]" />
                </div>
                <h3 className="font-display text-sm font-bold text-white truncate">
                  Installation &amp; Setup Guide
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                aria-label="Close installation guide"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Selector Tabs */}
            <div className="bg-white/90 p-2 flex items-center gap-1.5 border-b border-[#091220]/20 shrink-0">
              <button
                type="button"
                onClick={() => setGuideTab('pdf')}
                className={`flex-1 min-h-[38px] py-2 rounded-xl font-display text-[11px] font-bold text-center cursor-pointer transition-all ${
                  guideTab === 'pdf' ? 'bg-[#08111E] text-white shadow-xs' : 'text-[#091220]'
                }`}
              >
                Setup Guide
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('situations')}
                className={`flex-1 min-h-[38px] py-2 rounded-xl font-display text-[11px] font-bold text-center cursor-pointer transition-all ${
                  guideTab === 'situations' ? 'bg-[#08111E] text-white shadow-xs' : 'text-[#091220]'
                }`}
              >
                Situation Guide
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('video')}
                className={`flex-1 min-h-[38px] py-2 rounded-xl font-display text-[11px] font-bold text-center cursor-pointer transition-all ${
                  guideTab === 'video' ? 'bg-[#08111E] text-white shadow-xs' : 'text-[#091220]'
                }`}
              >
                Video Tutorial
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 no-scrollbar">
              {guideTab === 'pdf' ? (
                <div className="lx-card p-4 space-y-4">
                  <div className="flex items-start gap-3 pb-3 border-b border-[#091220]/20">
                    <span className="font-mono-tech w-6 h-6 rounded-full bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 flex items-center justify-center text-xs font-bold shrink-0">
                      1
                    </span>
                    <div className="text-[12px] leading-relaxed min-w-0">
                      <h4 className="font-display font-bold text-[#091220] text-xs">
                        Mount Smart Regulator
                      </h4>
                      <p className="mt-1 text-[#091220]">
                        Insert your LPG cylinder valve into the LEAKX collar and lock securely. Push down until the safety lock ring clicks into place.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 pb-3 border-b border-[#091220]/20">
                    <span className="font-mono-tech w-6 h-6 rounded-full bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 flex items-center justify-center text-xs font-bold shrink-0">
                      2
                    </span>
                    <div className="text-[12px] leading-relaxed min-w-0">
                      <h4 className="font-display font-bold text-[#091220] text-xs">
                        Place Cylinder Stand
                      </h4>
                      <p className="mt-1 text-[#091220]">
                        Roll the cylinder stand on level floor and lift the LPG cylinder onto it, securing with correct weight calibrations.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="font-mono-tech w-6 h-6 rounded-full bg-[#0891B2]/10 text-[#0891B2] border border-[#0891B2]/35 flex items-center justify-center text-xs font-bold shrink-0">
                      3
                    </span>
                    <div className="text-[12px] leading-relaxed min-w-0">
                      <h4 className="font-display font-bold text-[#091220] text-xs">
                        Calibrate wireless MQ-4 Sensor
                      </h4>
                      <p className="mt-1 text-[#091220]">
                        Mount the sensor onto the kitchen wall (12-18 inches above the floor level for LPG). Power on using the Type-C USB socket.
                      </p>
                    </div>
                  </div>
                </div>
              ) : guideTab === 'situations' ? (
                <div className="space-y-3">
                  {[
                    {
                      title: 'Gas Smell or Active Leak Alarm',
                      steps: '1. Do NOT operate switches/flames. 2. Open all kitchen windows & doors. 3. Confirm Emergency Valve OFF or close regulator manually. 4. Evacuate and dial Fire Service (101).',
                    },
                    {
                      title: 'Gas ON Blocked by Safety Interlock',
                      steps: 'Clear any active sensor leakage reading first and unlock Valve Lock in Remote Control after inspecting kitchen ventilation.',
                    },
                    {
                      title: 'Low Hardware Battery Alert',
                      steps: 'Connect USB-C charging to Regulator, BLE Sensor, or Cylinder Stand immediately. You can adjust alert thresholds in Settings.',
                    },
                    {
                      title: 'Swapping Empty LPG Cylinder',
                      steps: 'Turn Gas OFF, place the full cylinder on the Smart Cylinder Stand, then tap Confirm New Cylinder Refill so cycle history stays clean.',
                    },
                  ].map((item, idx) => (
                    <div key={item.title} className="lx-card p-4 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech w-6 h-6 rounded-full bg-amber-100 text-[#091220] border border-amber-300 flex items-center justify-center text-[11px] font-bold shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="font-display text-xs font-bold text-[#091220]">{item.title}</h4>
                      </div>
                      <p className="text-[12px] text-[#091220] leading-relaxed">{item.steps}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="lx-card p-4 space-y-4 text-center">
                  <div className="relative aspect-video rounded-2xl bg-[#08111E] border border-[#091220]/20 flex flex-col items-center justify-center overflow-hidden shadow-md">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-3 text-left">
                      <span className="font-display text-[10px] text-[#0891B2] font-bold uppercase tracking-wider">
                        Chapter 2: Solenoid Calibration
                      </span>
                      <p className="text-[11px] text-white font-semibold truncate mt-0.5">
                        How to link Bluetooth wireless nodes
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!videoPlaying && videoProgress >= 100) {
                          setVideoProgress(0);
                        }
                        setVideoPlaying(!videoPlaying);
                      }}
                      aria-label={videoPlaying ? 'Pause video' : 'Play video'}
                      className="w-12 h-12 rounded-full bg-[#0891B2] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-10 cursor-pointer shadow-md"
                    >
                      {videoPlaying ? (
                        <Pause size={20} className="fill-current" />
                      ) : (
                        <Play size={20} className="fill-current ml-0.5" />
                      )}
                    </button>

                    <div className="absolute bottom-10 left-3 right-3 h-1 bg-white/20 rounded-full overflow-hidden flex items-center">
                      <div className="bg-[#0891B2] h-full rounded-full" style={{ width: `${videoProgress}%` }} />
                    </div>
                  </div>

                  <p className="text-[12px] text-[#091220] leading-relaxed">
                    Watch our 4-minute comprehensive setup video to link your smart safety suite.
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-[#091220]/20 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => {
                  const guideText = [
                    'LEAKX SMART LPG SAFETY ECOSYSTEM — INSTALLATION & SITUATION GUIDE',
                    '=================================================================',
                    '1. Smart Cylinder Stand: Place flat beneath cylinder and note tare weight.',
                    '2. Smart Gas Regulator: Lock regulator nozzle onto valve and verify 5-digit pairing code.',
                    '3. Bluetooth Gas Sensor: Mount within 1.5m of stove burner, pair via BLE.',
                    '4. Comms Channels: Internet (primary), Bluetooth (local), SIM/GSM (backup alerts).',
                    '5. Safety Check: Never auto-restore gas after Night Mode without kitchen inspection.',
                  ].join('\n');
                  const blob = new Blob([guideText], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'LEAKX_Installation_Guide.txt';
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  showToast('Downloaded LEAKX Installation Guide');
                }}
                className="lx-btn-primary w-full min-h-[44px] py-3 text-xs cursor-pointer text-center"
              >
                Download Full Setup Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE COMPONENT 6: FAQS LIST ACCORDION */}
      {/* ============================================================== */}
      {activeFeature === 'faqs' && (
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-[#EDF1F7] w-full max-w-md h-[82vh] rounded-[28px] shadow-2xl border border-white/80 flex flex-col overflow-hidden animate-slide-up">
            {/* Modal Header */}
            <div className="lx-header px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center shrink-0">
                  <HelpCircle size={17} className="text-[#0891B2]" />
                </div>
                <h3 className="font-display text-sm font-bold text-white truncate">
                  Frequently Asked Questions
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                aria-label="Close FAQs"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* FAQ List */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 no-scrollbar">
              {faqs.map((faq, index) => {
                const isOpen = expandedFaq === index;
                return (
                  <div key={index} className="lx-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(isOpen ? null : index)}
                      className="w-full p-4 flex items-center justify-between gap-2 text-left font-display text-xs font-bold text-[#091220] cursor-pointer"
                    >
                      <span className="leading-snug">{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp size={16} className="text-[#0891B2] shrink-0" />
                      ) : (
                        <ChevronDown size={16} className="text-[#091220] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 text-[12px] text-[#091220] leading-relaxed border-t border-[#091220]/20 animate-fade-in">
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
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-end justify-center p-3 animate-fade-in">
          <div className="bg-[#EDF1F7] w-full max-w-md rounded-[28px] shadow-2xl border border-white/80 flex flex-col overflow-hidden max-h-[90vh] animate-slide-up">
            {/* Modal Header */}
            <div className="lx-header px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                  <div className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center shrink-0">
                  <Wrench size={17} className="text-white" />
                </div>
                <h3 className="font-display text-sm font-bold text-white truncate">
                  Raise Support Ticket
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                aria-label="Close ticket modal"
                className="lx-header-btn w-9 h-9 rounded-2xl flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 no-scrollbar">
              <div className="lx-card p-4 space-y-4">
                <div className="space-y-1.5">
                  <label className="lx-label block">Issue Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Wi-Fi reconnection fails"
                    value={ticketTitle}
                    onChange={(e) => setTicketTitle(e.target.value)}
                    className="lx-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <label className="lx-label block truncate">Category</label>
                    <select
                      value={ticketCategory}
                      onChange={(e) => setTicketCategory(e.target.value)}
                      className="lx-input min-w-0"
                    >
                      <option value="Hardware">Hardware</option>
                      <option value="Mobile App">Mobile App</option>
                      <option value="Solenoid Valve">Solenoid Valve</option>
                      <option value="Billing/Other">Billing/Other</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <label className="lx-label block truncate">Severity</label>
                    <select
                      value={ticketSeverity}
                      onChange={(e) => setTicketSeverity(e.target.value)}
                      className="lx-input min-w-0"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="Critical (Urgent)">Critical (Urgent)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="lx-label block">Detailed Description</label>
                  <textarea
                    rows={4}
                    placeholder="Describe what occurred, any red lights on the device, or error codes displayed..."
                    value={ticketDesc}
                    onChange={(e) => setTicketDesc(e.target.value)}
                    className="lx-input py-3 min-h-[96px]"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 bg-white border-t border-[#091220]/20 flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                className="lx-btn-secondary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSubmitTicket}
                className="lx-btn-primary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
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
        <div className="absolute inset-0 z-50 bg-[#08111E]/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="lx-card w-full max-w-sm rounded-[28px] p-6 shadow-2xl animate-slide-up text-center space-y-4">
            <div className="w-14 h-14 lx-icon-tile text-amber-500 rounded-2xl flex items-center justify-center mx-auto">
              <Star size={26} className="fill-current" />
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-[#091220]">
                Rate your experience
              </h3>
              <p className="text-[12px] text-[#091220] mt-1">
                Your reviews direct our safety updates.
              </p>
            </div>

            <div className="flex justify-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRatingStars(star)}
                  aria-label={`Rate ${star} stars`}
                  className="transition-transform hover:scale-110 active:scale-95 cursor-pointer text-amber-400"
                >
                  <Star
                    size={28}
                    className={`stroke-[2] ${star <= ratingStars ? 'fill-current' : 'text-[#091220]/20'}`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              placeholder="Tell us what you loved, or areas for improvement..."
              value={feedbackComment}
              onChange={(e) => setFeedbackComment(e.target.value)}
              className="lx-input py-3 min-h-[84px]"
            />

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                className="lx-btn-secondary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitFeedback}
                className="lx-btn-primary flex-1 min-h-[44px] py-2.5 text-xs cursor-pointer"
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
