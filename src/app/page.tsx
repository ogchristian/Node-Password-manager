import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Fingerprint, Shield, Zap, Smartphone, ArrowRight, 
  CheckCircle2, ChevronRight, Code
} from 'lucide-react';
import PreviewSlideshow from './PreviewSlideshow';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-200 overflow-x-hidden">
      
      {/* 1. TRANSPARENT DARK NAV */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800">
        <div className="flex justify-between items-center px-8 py-4 max-w-7xl mx-auto">
          
          {/* NEW LOGO MARK */}
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-1.5 rounded-lg shadow-lg shadow-blue-900/50 border border-blue-400/20">
              <Fingerprint className="text-white" size={20} strokeWidth={2.5} />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">Vault2026</span>
          </div>

          <div className="hidden md:flex space-x-8 text-sm font-medium text-slate-300">
            <a href="#" className="hover:text-white transition">Features</a>
            <Link href="/plans" className="hover:text-white transition">Plans</Link>
            <a href="#" className="hover:text-white transition">Documentation</a>
          </div>
          
          {/* UPDATED: Next.js Link pointing to /login */}
          <Link 
            href="/login" 
            className="px-5 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold hover:bg-blue-500 transition shadow-lg shadow-blue-900/20"
          >
            Sign In
          </Link>
        </div>
      </nav>

      {/* 2. ASYMMETRIC SPLIT HERO SECTION */}
      <header className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-8 overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] bg-gradient-to-bl from-blue-100/50 to-transparent rounded-full blur-[80px] -z-10"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-gradient-to-tr from-slate-200/50 to-transparent rounded-full blur-[80px] -z-10"></div>

        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 text-center lg:text-left z-10">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white text-blue-600 rounded-full text-xs font-bold mb-6 border border-gray-200 shadow-sm uppercase tracking-widest">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              <span>v2.0 Beta Live</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-black tracking-tighter mb-6 leading-[1.05] text-slate-900">
              The password manager for <span className="text-blue-600">modern</span> workflows.
            </h1>
            <p className="text-lg text-slate-600 mb-10 leading-relaxed font-medium max-w-xl mx-auto lg:mx-0">
              Zero-knowledge encryption meets an elegant, distraction-free interface. Engineered specifically for developers on Windows and Ubuntu.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-4">
              {/* UPDATED: Next.js Link pointing to /login */}
              <Link 
                href="/login" 
                className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-blue-600 transition-colors duration-300 shadow-xl shadow-slate-900/10 flex items-center justify-center group"
              >
                Get Started <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="w-full sm:w-auto px-8 py-4 bg-white border border-gray-200 text-slate-700 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-colors duration-300 flex items-center justify-center shadow-sm">
                <Code className="mr-2 text-slate-400" size={20} /> View API Docs
              </button>
            </div>
          </div>
          <div className="flex-1 relative w-full max-w-2xl lg:max-w-none perspective-1000">
            <div className="relative z-10 rounded-[2rem] bg-white p-2 shadow-2xl shadow-blue-900/10 border border-gray-200 transform lg:-rotate-2 hover:rotate-0 transition-transform duration-700 ease-out">
              <Image 
                src="/vaulthomephoto.png" 
                alt="Vault2026 App Interface"
                width={1200} 
                height={800}
                priority 
                className="rounded-[1.5rem] w-full h-auto object-cover"
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 flex items-center space-x-4 animate-bounce-slow">
                <div className="bg-green-100 p-2 rounded-full">
                  <CheckCircle2 className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status</p>
                  <p className="text-sm font-bold text-slate-900">Vault Encrypted</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3. LOGO CLOUD */}
      <section className="py-10 border-y border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16 opacity-50 grayscale">
           <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Built to run flawlessly on</p>
           <div className="flex gap-12 font-bold text-xl text-slate-800">
             <span>Ubuntu 24.04</span>
             <span>Windows 11</span>
             <span>iOS</span>
           </div>
        </div>
      </section>

      {/* 4. FEATURES GRID */}
      <section className="py-24 px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Shield className="text-blue-600" />} 
              title="End-to-End Encryption" 
              desc="Your data is encrypted locally using the Web Crypto API before it ever reaches our backend."
            />
            <FeatureCard 
              icon={<Zap className="text-orange-500" />} 
              title="Zero-Knowledge" 
              desc="We store your vault in MongoDB as unreadable gibberish. Only your Master Password can unlock it."
            />
            <FeatureCard 
              icon={<Smartphone className="text-purple-600" />} 
              title="Cross-Platform Ready" 
              desc="Code seamlessly on your iPad, deploy to Ubuntu, and access your vault from any modern browser."
            />
          </div>
        </div>
      </section>

      {/* 5. CROSS-PLATFORM PREVIEWS SECTION */}
      <section className="py-32 px-8 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
           <div className="text-center mb-16 max-w-3xl mx-auto">
              <h2 className="text-4xl font-black tracking-tight mb-4 text-slate-900">
                 Seamless security, <br/><span className="text-blue-600">everywhere</span> you go.
              </h2>
              <p className="text-lg text-slate-600">
                 Access your credentials instantly across all your devices with native apps and powerful browser extensions.
              </p>
           </div>

           <PreviewSlideshow />
        </div>
      </section>

      {/* 6. PRICING SECTION */}
      <section id="pricing" className="py-32 px-8 bg-slate-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black mb-4 text-slate-900">Simple, transparent pricing.</h2>
            <p className="text-slate-600 font-medium">No hidden fees. No data harvesting. Just security.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <PricingCard 
              tier="Personal" 
              price="0" 
              features={["Unlimited Passwords", "1 Device Sync", "Local Encryption"]} 
            />
            <PricingCard 
              tier="Pro Developer" 
              price="4" 
              features={["API Access", "Unlimited Devices", "Priority Support"]} 
              recommended
            />
            <PricingCard 
              tier="Enterprise" 
              price="12" 
              features={["Self-Hosted Option", "Audit Logs", "Dedicated Manager"]} 
            />
          </div>
        </div>
      </section>

      {/* 7. DARK FOOTER WITH NEW LOGO */}
      <footer className="py-24 px-8 bg-slate-950 text-white">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-12">
          
          {/* NEW FOOTER LOGO */}
          <div className="flex flex-col items-center space-y-4">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-3 rounded-2xl border border-slate-700 shadow-inner">
              <Fingerprint className="text-white" size={32} strokeWidth={2} />
            </div>
            <span className="font-bold text-2xl tracking-tight">Vault2026</span>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center space-y-6 md:space-y-0 md:space-x-12 text-sm font-medium">
            <a href="#" className="hover:text-slate-300 transition">Features</a>
            <a href="#" className="hover:text-slate-300 transition">Security</a>
            <Link href="/plans" className="hover:text-slate-300 transition">Plans</Link>
            <a href="#" className="hover:text-slate-300 transition">Contact</a>
          </div>
          <div className="pt-12 border-t border-white/10 w-full text-xs font-semibold tracking-wide text-slate-500">
            © 2026 Vault2026. Built with Next.js and Flask.
          </div>
        </div>
      </footer>

    </div>
  );
}

/* --- HELPER COMPONENTS --- */

function FeatureCard({ icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="bg-white p-8 rounded-[2rem] border border-gray-200 hover:border-blue-300 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 shadow-sm">
      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-6 border border-gray-100 shadow-inner">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3 text-slate-900">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
       <div className="mt-6 flex items-center text-blue-600 font-bold text-xs uppercase tracking-widest cursor-pointer hover:text-blue-700 transition-colors">
        Learn More <ChevronRight size={14} className="ml-1" />
      </div>
    </div>
  );
}

function PricingCard({ tier, price, features, recommended = false }: { tier: string, price: string, features: string[], recommended?: boolean }) {
  return (
    <div className={`relative p-8 rounded-[2.5rem] border ${recommended ? 'border-blue-500 bg-white shadow-xl shadow-blue-100' : 'border-gray-200 bg-white shadow-sm'} hover:border-blue-400 transition-all duration-500 group flex flex-col`}>
      {recommended && (
        <span className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-blue-200">
          Most Popular
        </span>
      )}
      <h3 className="text-lg font-bold text-slate-500 mb-2">{tier}</h3>
      <div className="flex items-baseline mb-8">
        <span className="text-4xl font-black text-slate-900">${price}</span>
        <span className="text-slate-500 ml-2">/mo</span>
      </div>
      <ul className="space-y-4 mb-10 flex-1">
        {features.map((f, i) => (
          <li key={i} className="flex items-center text-sm text-slate-700 font-medium">
            <CheckCircle2 size={16} className="text-blue-500 mr-3 shrink-0" /> {f}
          </li>
        ))}
      </ul>
      <Link
        href="/login"
        className={`block w-full py-4 rounded-2xl font-bold transition-all text-center ${recommended ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-900'}`}
      >
        Choose {tier}
      </Link>
    </div>
  );
}