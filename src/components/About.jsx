import React from 'react';
import { Link } from 'react-router-dom';
// ⚠️ အရေးကြီးဆုံးအပိုင်း: သင်၏ components ဖိုဒါလမ်းကြောင်းအတိုင်း အောက်ပါလိုင်းများကို စစ်ဆေးပြီး ထည့်ပေးပါ
import Header from '../components/Header'; // ဖိုင်လမ်းကြောင်း လိုအပ်သလို ပြင်ပါ
import Footer from '../components/Footer'; // ဖိုင်လမ်းကြောင်း လိုအပ်သလို ပြင်ပါ

import { 
  Users, 
  Building2, 
  MapPin, 
  Handshake, 
  Award, 
  Target, 
  Eye, 
  CheckCircle, 
  Calendar,
  Globe2,
  ChevronRight,
  Cpu
} from 'lucide-react';

const About = () => {
  // 📊 Smart Courier Ecosystem Stats Data
  const stats = [
    { icon: <Users className="w-6 h-6 text-amber-600" />, count: "500+", label: "Ecosystem Partners & Fleet Drivers" },
    { icon: <Building2 className="w-6 h-6 text-amber-600" />, count: "150+", label: "Smart Hubs & Fulfillment Centers" },
    { icon: <MapPin className="w-6 h-6 text-amber-600" />, count: "Over 100", label: "Connected Cities" },
    { icon: <Handshake className="w-6 h-6 text-amber-600" />, count: "5,000+", label: "Integrated Enterprise & B2B Clients" },
  ];

  // 🛠️ Advanced Tech-Driven Services Offering
  const services = [
    "Same Day Delivery (နေ့ချင်းရောက် ဝန်ဆောင်မှု)", 
    "Extra Care Delivery (အထူးဂရုစိုက်ရမည့် ပစ္စည်းများ ပို့ဆောင်မှု)", 
    "Last Mile Delivery & Cash on Delivery (အိမ်အရောက်ပို့စနစ်နှင့် ငွေကောက်ခံမှု)", 
    "Express Delivery Service (အမြန်ချောပို့ ဝန်ဆောင်မှု)", 
    "Warehousing & Micro-Fulfillment (ပစ္စည်းသိုလှောင်ခြင်းနှင့် ထုပ်ပိုးစနစ်)", 
    "Milk Run Delivery (သတ်မှတ်လမ်းကြောင်းအတိုင်း အလှည့်ကျ ပို့ဆောင်မှု)", 
    "Corporate Dispatch Service (ရုံးလုပ်ငန်းသုံး စာရွက်စာတမ်း အမြန်ပို့စနစ်)", 
    "Direct Marketing Logistics (ကုန်ပစ္စည်းကြော်ငြာနှင့် ဖြန့်ချိမှု လုပ်ငန်း)", 
    
  ];

  // 🚀 Strategic Milestones
  const milestones = [
    { year: "2018", title: "Inception of Smart Courier Platform", desc: "Launched in Silicon Valley and Singapore with a core team of AI engineers and logistics veterans." },
    { year: "2020", title: "Expansion to ASEAN Regional Hubs", desc: "Established major operational infrastructure in Bangkok, Kuala Lumpur, and Yangon Downtown Areas." },
    { year: "2022", title: "Next-Gen IoT Integration", desc: "Deployed dynamic real-time telemetry, automated asset tags, and driver-app sync engines across the upper and lower regions." },
    { year: "2024", title: "Pan-Asian Smart Network License", desc: "Achieved full international multi-modal logistics clearance, expanding footprints to cross-border routes including Singapore, Thailand, and South China." },
    { year: "2025", title: "Global ISO Quality & Security Standards", desc: "Achieved ISO 9001:2025 and ISO 27001 certifications for premium cloud-data handling and eco-friendly delivery routing." },
    { year: "2026", title: "Autonomous Ecosystem Breakthrough", desc: "Successfully scaled the decentralized ecosystem to empower independent local riders and multi-vendor networks globally." },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-left">
      <Header />
      
      {/* 1. Breadcrumb Banner */}
      <div className="bg-white border-b border-slate-200 py-6 px-6 sm:px-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">About Our Platform</h1>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">Learn more about Smart Courier Ecosystem</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Link to="/" className="hover:text-amber-600 transition-colors">Home</Link>
            <ChevronRight size={14} className="text-slate-400" />
            <span className="text-amber-600">Who We Are</span>
          </div>
        </div>
      </div>

      {/* 2. Stats Grid Counter Section */}
      <section className="py-12 px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="p-3 bg-amber-50 rounded-lg shrink-0">
                {stat.icon}
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{stat.count}</div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Company Summary Section */}
      <section className="py-8 px-6 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-widest flex items-center gap-1.5">
            <Cpu className="w-4 h-4" /> Platform Core Summary
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 leading-tight">
            Pioneering Global Supply Chains with Smart Courier Ecosystem Technologies
          </h2>
          <div className="text-sm text-slate-600 leading-relaxed space-y-4 font-medium">
            <p>
              The <strong>Smart Courier Ecosystem</strong> was engineered to bridge physical barriers with dynamic software infrastructure. Starting with high-performing operations in tech-forward regional nodes, our platform primarily focuses on real-time hardware telemetry, machine learning routing, and hyper-scalable delivery management systems. 
            </p>
            <p>
              By expanding critical regional network nodes through localized strategic smart hubs, we have successfully digitized cross-border logistics lanes. We integrated automated API infrastructure to empower modern social-commerce networks, regional online merchants, and massive e-commerce corporate stakeholders with transparent end-to-end multi-channel data.
            </p>
            <p>
              Today, the <strong>Smart Courier Ecosystem</strong> acts as a decentralized software and dispatch powerhouse, unlocking effortless last-mile analytics, localized parcel sorting, automated payments, and multi-vendor integrations. We connect local small businesses directly with broader networks covering global trade gateways flawlessly.
            </p>
          </div>
        </div>
        
        {/* Right Info Box: Vision & Mission */}
        <div className="space-y-6 lg:mt-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500"></div>
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-amber-600" />
              <h3 className="text-md font-bold text-slate-800">Our Mission</h3>
            </div>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              To build a highly customer-centric, cloud-native logistics backbone where merchants and end-consumers experience genuine accessibility through affordable, predictive, and error-free automated operations.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-800"></div>
            <div className="flex items-center gap-2 mb-3">
              <Eye className="w-5 h-5 text-slate-800" />
              <h3 className="text-md font-bold text-slate-800">Our Vision</h3>
            </div>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              To shatter traditional geometric boundaries and securely stream packages directly to the customer’s precise digital coordinate location.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Core Services Offering */}
      <section className="bg-slate-900 text-white py-16 px-6 mt-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center md:text-left mb-10">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">Next-Gen Capabilities</span>
            <h2 className="text-2xl font-extrabold tracking-tight mt-1">Our Ecosystem Offerings</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service, index) => (
              <div key={index} className="bg-slate-800 border border-slate-700/60 rounded-xl p-4 flex items-center gap-3 hover:border-amber-500/50 transition-colors">
                <CheckCircle className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="text-xs font-bold tracking-wide text-slate-200">{service}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Company Milestones Timeline */}
      <section className="py-16 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <Award className="w-8 h-8 text-amber-600 mx-auto mb-2" />
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Platform Evolution</h2>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">The Journey of Smart Courier Ecosystem</p>
        </div>

        <div className="relative border-l-2 border-slate-200 pl-6 sm:pl-8 space-y-8 ml-4">
          {milestones.map((item, index) => (
            <div key={index} className="relative group">
              <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 bg-white border-4 border-amber-500 rounded-full w-4 h-4 group-hover:bg-amber-500 transition-colors"></div>
              
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-sm font-black text-amber-600 font-mono tracking-wider">{item.year}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-800">{item.title}</h3>
                <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Commitment Footer Callout */}
      <section className="bg-amber-50/60 border-t border-b border-amber-200 py-10 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <Globe2 className="w-6 h-6 text-amber-600 mx-auto" />
          <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Sustainable Global Logistics Network</p>
          <p className="text-xs font-medium text-slate-600 leading-relaxed">
            As the ecosystem scales across multiple countries, we actively prioritize operational safety, high infrastructure availability, and optimized carbon footprints while empowering cross-border delivery agents through agile micro-decisions.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;