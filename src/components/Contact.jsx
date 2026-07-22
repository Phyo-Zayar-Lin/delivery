import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header'; // ဖိုင်လမ်းကြောင်း လိုအပ်သလို ပြင်ပါ
import Footer from '../components/Footer'; // ဖိုင်လမ်းကြောင်း လိုအပ်သလို ပြင်ပါ
import { 
  MapPin, 
  Clock, 
  Phone, 
  Mail, 
  ChevronRight, 
  Send,
  MessageSquare
} from 'lucide-react';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Form ပေးပို့မည့် logic ကို ဤနေရာတွင် ရေးနိုင်သည်
    console.log('Form Submitted:', formData);
    alert('Thank you for contacting Smart Courier Ecosystem! We will get back to you soon.');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-left flex flex-col justify-between">
      <div>
        <Header />

        {/* 1. Breadcrumb Banner */}
        <div className="bg-white border-b border-slate-200 py-6 px-6 sm:px-12">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Contact Us</h1>
              <p className="text-xs text-slate-400 font-semibold mt-0.5">Get in touch with Smart Courier Ecosystem</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Link to="/" className="hover:text-amber-600 transition-colors">Home</Link>
              <ChevronRight size={14} className="text-slate-400" />
              <span className="text-amber-600">Contact Us</span>
            </div>
          </div>
        </div>

        {/* 2. Main Content Grid */}
        <main className="max-w-6xl mx-auto py-12 px-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Side: Contact Information Cards */}
          <div className="lg:col-span-1 space-y-4">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block">Contact Address</span>
            
            {/* Address Card */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-md font-bold text-slate-900 border-b border-slate-100 pb-2">
                Smart Courier Ecosystem HQ
              </h3>
              
              <div className="flex items-start gap-3 text-xs">
                <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-slate-400 uppercase tracking-wider mb-0.5">Head Office</span>
                  <p className="text-slate-700 font-semibold leading-relaxed">
                    Oke Kyin Road, Hlaing Township, Yangon.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-xs pt-2">
                <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="block font-bold text-slate-400 uppercase tracking-wider mb-0.5">Office Hours</span>
                  <p className="text-slate-700 font-bold">8AM to 5PM</p>
                </div>
              </div>
            </div>

            {/* Hotline & Email Card */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-md font-bold text-slate-900 border-b border-slate-100 pb-2">
                Direct Contact
              </h3>

              <div className="flex items-center gap-3 text-xs">
                <Phone className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <span className="block font-bold text-slate-400 uppercase tracking-wider">Phone</span>
                  <a href="tel:+959779888688" className="text-sm font-black text-slate-800 font-mono hover:text-amber-600 transition-colors">
                    (+95) 9408532175
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs pt-2">
                <Mail className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <span className="block font-bold text-slate-400 uppercase tracking-wider">Email</span>
                  <a href="mailto:info@royalx.net" className="text-sm font-bold text-slate-700 font-mono hover:text-amber-600 transition-colors">
                    info@smartcourier.net
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Get In Touch Feedback Form */}
          <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <MessageSquare className="w-5 h-5 text-amber-600" />
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">GET IN TOUCH</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">Your Name</label>
                  <input 
                    type="text" 
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-semibold focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">Email Address</label>
                  <input 
                    type="email" 
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@domain.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-semibold focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">Subject</label>
                <input 
                  type="text" 
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Inquiry about delivery service"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-semibold focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-600 mb-1.5 uppercase tracking-wider">Message</label>
                <textarea 
                  name="message"
                  required
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-semibold focus:outline-none focus:border-amber-500 focus:bg-white transition-all resize-none"
                ></textarea>
              </div>

              <button 
                type="submit"
                className="w-full sm:w-auto bg-slate-900 hover:bg-amber-600 text-white font-bold text-xs py-3.5 px-8 rounded-lg tracking-wider uppercase transition-all shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Send Message
              </button>
            </form>
          </div>

        </main>
      </div>

      <Footer />
    </div>
  );
};

export default Contact;