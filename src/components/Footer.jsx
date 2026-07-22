import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ChevronRight, 
  MapPin, 
  Phone, 
  Mail, 
  Send, 
  ShieldCheck, 
  FileText 
} from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 font-sans text-left border-t border-slate-800">
      {/* Main Footer Content Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* Column 1: Quick Links */}
        <div>
          <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Quick Links</h3>
          <ul className="space-y-2.5 text-xs font-medium">
            <li>
              <Link to="/" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> About
              </Link>
            </li>
            <li>
              <Link to="/calculator-page" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Price Calculator
              </Link>
            </li>
            <li>
              <Link to="/network" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Our Network
              </Link>
            </li>
            <li>
              <Link to="/tracking" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Tracking
              </Link>
            </li>
            <li>
              <Link to="/careers" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Careers
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 2: Support */}
        <div>
          <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Support</h3>
          <ul className="space-y-2.5 text-xs font-medium">
            <li>
              <Link to="/faq" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Frequently Asked Questions
              </Link>
            </li>
            <li>
              <Link to="/user-guide" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> User Guide
              </Link>
            </li>
            <li>
              <Link to="/feedback" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Feedback
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Contact Us
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Terms & Conditions
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight size={12} className="text-slate-500" /> Privacy Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Corporate Head Office Info */}
        <div>
          <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Head Office</h3>
          <ul className="space-y-3 text-xs leading-relaxed font-medium">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="text-blue-500 shrink-0 mt-0.5" />
              <span>Oke Kyin Road, Hlaing Township, Yangon</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone size={16} className="text-blue-500 shrink-0" />
              <a href="tel:+959408532175" className="hover:text-white transition-colors">(+95) 9408532175</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="text-blue-500 shrink-0" />
              <a href="mailto:smartcourier.net" className="hover:text-white transition-colors">info@smartcourier.net</a>
            </li>
          </ul>
        </div>

        {/* Column 4: Newsletter Box Component Section */}
        <div>
          <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Newsletter</h3>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-3">
            <input 
              type="email" 
              placeholder="Enter your email address..." 
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-blue-500 placeholder-slate-500 transition-colors shadow-inner"
              required
            />
            <button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider py-2.5 rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2"
            >
              <Send size={12} /> Subscribe Us
            </button>
            <p className="text-[11px] text-slate-500 mt-1 font-medium">Get latest updates and offers.</p>
          </form>
        </div>

      </div>

      {/* Bottom Legal Copyright Layer Bar */}
      <div className="border-t border-slate-800 bg-slate-950 px-6 py-4 text-center text-xs text-slate-500 font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 Smart Courier Ecosystem. All rights reserved.</p>
          <div className="flex gap-5 text-slate-400">
            <Link to="/terms" className="hover:text-white transition-colors flex items-center gap-1">
              <FileText size={12} /> Terms of Service
            </Link>
            <Link to="/privacy" className="hover:text-white transition-colors flex items-center gap-1">
              <ShieldCheck size={12} /> Privacy Framework
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;