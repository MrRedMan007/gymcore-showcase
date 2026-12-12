import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Download,
  Fingerprint,
  Palette,
  ShieldCheck,
  Wallet,
  Database,
  Users,
  Sparkles,
  Check,
  Globe,
  Keyboard,
  ArrowDown,
  MessageCircle,
  Cpu,
} from 'lucide-react';
import { LiquidCursor } from './components/LiquidCursor';
import { TiltGlassCard } from './components/TiltGlassCard';
import { InteractiveMockup, type ScanDemo } from './components/InteractiveMockup';

type Lang = 'fr' | 'en' | 'ar';

const BRAND_PALETTES = [
  { name: 'GymCore Emerald', primary: '#10b981', secondary: '#06b6d4' },
  { name: 'Crimson Boxing', primary: '#f43f5e', secondary: '#fb923c' },
  { name: 'Royal Gold VIP', primary: '#f59e0b', secondary: '#eab308' },
  { name: 'CrossFit Violet', primary: '#8b5cf6', secondary: '#ec4899' },
  { name: 'Arctic Cyber', primary: '#38bdf8', secondary: '#818cf8' },
];

const DEMO_SCANS: Omit<ScanDemo, 'id'>[] = [
  { name: 'Ahmed Ben Ali', plan: '1 Year VIP', granted: true, reason: '248 days remaining • Door Unlocked', daysLeft: 248 },
  { name: 'Sonia Mansouri', plan: '1 Month Standard', granted: false, reason: 'Subscription expired 2 days ago', daysLeft: 0 },
  { name: 'Youssef Trabelsi', plan: '3 Months Pack', granted: true, reason: '42 days left • Welcome!', daysLeft: 42 },
  { name: 'Karim Haddad', plan: '10 Sessions Card', granted: false, reason: '0 sessions remaining', daysLeft: 0 },
];

const RELEASE_URL =
  'https://github.com/MrRedMan007/gymcore-showcase/releases/latest/download/GymCore.Setup.1.0.0.exe';
const WHATSAPP_BASE = 'https://wa.me/21651003216';

const COPY = {
  fr: {
    badge: '100% Offline • Windows .EXE • Empreinte ZKTeco • iOS Liquid Glass',
    h1a: 'Gérez votre salle de sport',
    h1b: 'sans internet, sans limites.',
    sub: "Contrôle d'accès par empreinte digitale ZKTeco & USB, thème automatique depuis votre logo, multi-utilisateurs avec privilèges, caisse journalière, mini-boutique POS et sauvegardes SQLite locales.",
    ctaDownload: 'Télécharger Windows .EXE (Essai 14j)',
    ctaDemo: 'Démo WhatsApp',
    nav: ['Accueil', 'Démo Live', 'Fonctions', 'ZKTeco', 'Tarifs'],
    featuresTitle: 'Conçu pour les salles modernes',
    featuresSub: 'Chaque module est pensé pour la rapidité à la réception et le contrôle total du propriétaire.',
    pricingTitle: 'Tarifs simples & transparents',
    pricingSub: '14 jours gratuits sans carte bancaire. Activation 100% offline liée au PC.',
  },
  en: {
    badge: '100% Offline • Windows .EXE • ZKTeco Fingerprint • iOS Liquid Glass',
    h1a: 'Run your entire gym',
    h1b: 'offline, effortlessly.',
    sub: 'ZKTeco & USB fingerprint access control, automatic brand colors extracted from your logo, granular multi-user RBAC permissions, daily cash register, Mini POS & local SQLite backups.',
    ctaDownload: 'Download Windows .EXE (14-Day Trial)',
    ctaDemo: 'WhatsApp Demo',
    nav: ['Home', 'Live Demo', 'Features', 'ZKTeco', 'Pricing'],
    featuresTitle: 'Everything a modern gym needs',
    featuresSub: 'Built for instant front-desk check-ins and total owner visibility.',
    pricingTitle: 'Simple, one-time or yearly licensing',
    pricingSub: 'Try free for 14 days. 100% offline hardware-locked activation.',
  },
  ar: {
    badge: '100% بدون إنترنت • Windows .EXE • بصمة ZKTeco • تصميم زجاجي',
    h1a: 'أدر قاعة الرياضة الخاصة بك',
    h1b: 'بدون إنترنت وبأعلى احترافية.',
    sub: 'نظام دخول بالبصمة ZKTeco و USB، استخراج تلقائي لألوان القاعة من الشعار، حسابات متعددة بصلاحيات دقيقة، صندوق يومي، متجر مصغر ونسخ احتياطي محلي.',
    ctaDownload: 'تحميل نسخة Windows .EXE (تجربة 14 يوم)',
    ctaDemo: 'طلب عرض عبر واتساب',
    nav: ['الرئيسية', 'تجربة حية', 'المميزات', 'البصمة', 'الأسعار'],
    featuresTitle: 'كل ما تحتاجه قاعة رياضية عصرية',
    featuresSub: 'سرعة فائقة في الاستقبال وتحكم كامل لصاحب القاعة.',
    pricingTitle: 'أسعار واضحة بدون اشتراكات مخفية',
    pricingSub: 'جرب مجاناً لمدة 14 يوماً. تفعيل أوفلاين 100% على جهازك.',
  },
} as const;

function playBeep(granted: boolean) {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    osc.type = granted ? 'sine' : 'sawtooth';
    osc.frequency.setValueAtTime(granted ? 680 : 210, now);
    osc.frequency.setValueAtTime(granted ? 920 : 155, now + 0.1);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.32);
  } catch {
    // ignore audio block
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>('fr');
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [scan, setScan] = useState<ScanDemo | null>(null);
  const [scanIdx, setScanIdx] = useState(0);
  const [activeKey, setActiveKey] = useState<string>('');

  const sectionIds = ['hero', 'demo', 'features', 'hardware', 'pricing'];
  const currentPalette = BRAND_PALETTES[paletteIdx];
  const copy = COPY[lang];

  // Scroll-linked motion graphics
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  const demoRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: demoScroll } = useScroll({
    target: demoRef,
    offset: ['start end', 'end start'],
  });
  const mockupRotateX = useTransform(demoScroll, [0, 0.45, 1], [14, 0, -8]);
  const mockupScale = useTransform(demoScroll, [0, 0.45, 1], [0.92, 1.02, 0.95]);
  const parallaxLeft = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const parallaxRight = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const orbShiftY = useTransform(scrollYProgress, [0, 1], [0, -180]);

  useEffect(() => {
    document.documentElement.style.setProperty('--primary', currentPalette.primary);
    document.documentElement.style.setProperty('--secondary', currentPalette.secondary);
  }, [currentPalette]);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const cyclePalette = useCallback(() => {
    setPaletteIdx((i) => (i + 1) % BRAND_PALETTES.length);
  }, []);

  const triggerScan = useCallback(() => {
    const next = DEMO_SCANS[scanIdx % DEMO_SCANS.length];
    setScanIdx((i) => i + 1);
    setScan({ ...next, id: Date.now() });
    playBeep(next.granted);
  }, [scanIdx]);

  const cycleLang = useCallback(() => {
    setLang((l) => (l === 'fr' ? 'en' : l === 'en' ? 'ar' : 'fr'));
  }, []);

  const scrollToSection = useCallback((idx: number) => {
    const el = document.getElementById(sectionIds[idx]);
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Interactive Keyboard Shortcuts!
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (['1', '2', '3', '4', '5'].includes(k)) {
        setActiveKey(k);
        scrollToSection(Number(k) - 1);
      } else if (k === 'c') {
        setActiveKey('C');
        cyclePalette();
      } else if (k === 's') {
        setActiveKey('S');
        triggerScan();
      } else if (k === 'l') {
        setActiveKey('L');
        cycleLang();
      }
      setTimeout(() => setActiveKey(''), 600);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cyclePalette, triggerScan, cycleLang, scrollToSection]);

  useEffect(() => {
    if (!scan) return;
    const t = setTimeout(() => setScan(null), 4200);
    return () => clearTimeout(t);
  }, [scan]);

  const features = [
    {
      icon: Fingerprint,
      title: 'ZKTeco LAN & USB Fingerprint',
      desc: 'Real-time TCP/IP port 4370 check-in, remote turnstile door unlock, USB bridge hook, QR/RFID fallback & Second-Screen reception display.',
    },
    {
      icon: Palette,
      title: 'Auto-Colors From Gym Logo',
      desc: 'Upload your gym logo once — GymCore extracts Primary & Secondary colors and transforms the entire Liquid Glass interface automatically.',
    },
    {
      icon: ShieldCheck,
      title: 'Multi-User RBAC & Audit Log',
      desc: 'Owner, Manager, Receptionist, Coach & custom roles with per-user privilege checkboxes, quick PIN switch, and full activity audit trail.',
    },
    {
      icon: Users,
      title: 'Complete Adherents & Debts',
      desc: 'Webcam photos, monthly/session plans, freeze/pause auto-extending dates, partial payments ("Reste à payer"), printable QR cards & 1-click WhatsApp reminders.',
    },
    {
      icon: Wallet,
      title: 'Caisse, Expenses & Mini POS',
      desc: 'Daily cash register shifts, expenses & net profit analytics, water/protein POS with live stock alerts, lockers rental & weekly group classes.',
    },
    {
      icon: Database,
      title: '100% Offline SQLite + USB Backup',
      desc: 'Zero internet required. Local SQLite database on disk, automatic daily backups, 1-click USB export/restore & Excel (.xlsx) reports.',
    },
  ];

  return (
    <div className="min-h-screen relative selection:bg-[var(--primary)] selection:text-slate-950">
      <LiquidCursor />

      {/* Scroll-linked top Liquid Progress Bar */}
      <motion.div
        style={{
          scaleX: smoothProgress,
          transformOrigin: '0%',
          background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
        }}
        className="fixed top-0 left-0 right-0 h-1 z-50 shadow-[0_0_20px_var(--primary)]"
      />

      {/* Morphing Scroll-Reactive Aurora Background Orbs */}
      <motion.div style={{ y: orbShiftY }} className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={{ x: [0, 80, -40, 0], y: [0, -50, 40, 0], scale: [1, 1.2, 0.95, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -left-24 w-[620px] h-[620px] rounded-full blur-[140px] opacity-40"
          style={{ background: 'radial-gradient(circle, var(--primary), transparent 68%)' }}
        />
        <motion.div
          animate={{ x: [0, -90, 45, 0], y: [0, 60, -40, 0], scale: [1, 1.15, 0.92, 1] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/3 -right-28 w-[640px] h-[640px] rounded-full blur-[150px] opacity-35"
          style={{ background: 'radial-gradient(circle, var(--secondary), transparent 68%)' }}
        />
        <motion.div
          animate={{ x: [0, 50, -60, 0], y: [0, -60, 35, 0] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-0 left-1/3 w-[520px] h-[520px] rounded-full blur-[150px] opacity-25"
          style={{ background: 'radial-gradient(circle, var(--primary), var(--secondary), transparent 72%)' }}
        />
      </motion.div>

      {/* Floating Liquid Glass Navbar */}
      <header className="fixed top-4 inset-x-0 z-40 px-4">
        <motion.div
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="max-w-6xl mx-auto glass-panel rounded-full px-5 h-16 flex items-center justify-between"
        >
          <a href="#hero" className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-2xl flex items-center justify-center font-black text-slate-950 text-lg shadow-lg"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))' }}
            >
              G
            </div>
            <span className="font-black text-lg tracking-tight">GymCore</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            {copy.nav.map((label, idx) => (
              <button
                key={label}
                onClick={() => scrollToSection(idx)}
                className="hover:text-white transition flex items-center gap-1"
              >
                {label}
                <span className="text-[10px] opacity-40 font-mono">{idx + 1}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={cyclePalette}
              title="Switch Theme Color (Press C)"
              className="glass-pill p-2 rounded-full hover:border-[var(--primary)]"
            >
              <Palette className="w-4 h-4 text-[var(--primary)]" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={cycleLang}
              title="Switch Language (Press L)"
              className="glass-pill px-3 py-1.5 rounded-full text-xs font-bold uppercase flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5 opacity-70" /> {lang}
            </motion.button>
            <a href={RELEASE_URL} className="btn-liquid px-4 py-2 rounded-full text-xs flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> .EXE
            </a>
          </div>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="relative z-10">
        {/* HERO SECTION */}
        <section id="hero" className="pt-36 pb-16 px-6 max-w-6xl mx-auto text-center relative">
          {/* Scroll-linked Floating Parallax Glass Pills */}
          <motion.div
            style={{ x: parallaxLeft }}
            className="hidden lg:flex items-center gap-2 glass-pill px-4 py-2 rounded-full text-xs font-semibold absolute top-44 left-4"
          >
            <Fingerprint className="w-4 h-4 text-[var(--primary)]" /> ZKTeco TCP/IP 4370
          </motion.div>
          <motion.div
            style={{ x: parallaxRight }}
            className="hidden lg:flex items-center gap-2 glass-pill px-4 py-2 rounded-full text-xs font-semibold absolute top-52 right-4"
          >
            <Sparkles className="w-4 h-4 text-[var(--secondary)]" /> Auto-Color from Logo
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 glass-pill px-4 py-1.5 rounded-full text-xs font-bold text-[var(--primary)] mb-7"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--primary)] animate-ping" />
            {copy.badge}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.06]"
          >
            {copy.h1a}
            <br />
            <span className="text-brand-gradient">{copy.h1b}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-6 text-base sm:text-lg text-slate-300/85 max-w-2xl mx-auto leading-relaxed"
          >
            {copy.sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.26 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <a
              href={RELEASE_URL}
              className="btn-liquid px-7 py-4 rounded-2xl text-sm sm:text-base flex items-center gap-2.5"
            >
              <Download className="w-5 h-5" /> {copy.ctaDownload}
            </a>
            <a
              href={`${WHATSAPP_BASE}?text=${encodeURIComponent('Bonjour, je souhaite une démo de GymCore pour ma salle de sport !')}`}
              target="_blank"
              rel="noreferrer"
              className="glass-panel hover:border-[var(--primary)] px-7 py-4 rounded-2xl text-sm sm:text-base font-bold flex items-center gap-2 transition"
            >
              <MessageCircle className="w-5 h-5 text-[var(--primary)]" /> {copy.ctaDemo}
            </a>
          </motion.div>

          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="mt-10 opacity-45 flex justify-center"
          >
            <ArrowDown className="w-5 h-5" />
          </motion.div>
        </section>

        {/* INTERACTIVE 3D SCROLL-LINKED MOCKUP DEMO */}
        <section id="demo" ref={demoRef} className="py-10 px-6 max-w-5xl mx-auto" style={{ perspective: 1200 }}>
          <motion.div
            style={{
              rotateX: mockupRotateX,
              scale: mockupScale,
              transformStyle: 'preserve-3d',
            }}
          >
            <InteractiveMockup
              brandName={currentPalette.name}
              scan={scan}
              onTriggerScan={triggerScan}
              onCyclePalette={cyclePalette}
            />
          </motion.div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-24 px-6 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">{copy.featuresTitle}</h2>
            <p className="mt-3 text-slate-400 max-w-xl mx-auto">{copy.featuresSub}</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, idx) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: false, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: (idx % 3) * 0.08 }}
                >
                  <TiltGlassCard className="p-6 h-full">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
                      style={{
                        background: 'linear-gradient(135deg, color-mix(in srgb, var(--primary) 26%, transparent), color-mix(in srgb, var(--secondary) 22%, transparent))',
                        border: '1px solid rgba(255,255,255,0.18)',
                      }}
                    >
                      <Icon className="w-6 h-6 text-[var(--primary)]" />
                    </div>
                    <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                    <p className="text-sm text-slate-300/80 leading-relaxed">{f.desc}</p>
                  </TiltGlassCard>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* HARDWARE SHOWCASE */}
        <section id="hardware" className="py-16 px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
            whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <TiltGlassCard className="p-8 sm:p-10">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-mono text-[var(--primary)]">
                    <Cpu className="w-3.5 h-3.5" /> PLUG & PLAY HARDWARE
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black">ZKTeco LAN, USB Scanners, RFID & QR</h3>
                  <p className="text-sm text-slate-300/85 max-w-xl leading-relaxed">
                    Connect directly over local Ethernet (TCP/IP port 4370) to receive instant fingerprint check-ins and unlock turnstile relays automatically — plus built-in Simulator mode for instant testing without hardware.
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    scrollToSection(1);
                    setTimeout(triggerScan, 450);
                  }}
                  className="btn-liquid px-6 py-3.5 rounded-2xl text-sm shrink-0 flex items-center gap-2"
                >
                  <Fingerprint className="w-5 h-5" /> Try Live Scan
                </motion.button>
              </div>
            </TiltGlassCard>
          </motion.div>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="py-24 px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.3 }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">{copy.pricingTitle}</h2>
            <p className="mt-3 text-slate-400">{copy.pricingSub}</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <TiltGlassCard className="p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--secondary)] mb-2">
                  Yearly License
                </div>
                <div className="text-4xl font-black">
                  290 DT <span className="text-sm font-normal opacity-60">/ an</span>
                </div>
                <div className="text-xs opacity-60 mt-1">(~99 USD / year international)</div>
                <ul className="mt-6 space-y-3 text-sm text-slate-200">
                  {[
                    'All 35+ GymCore modules unlocked',
                    'Unlimited members & staff accounts',
                    'ZKTeco LAN + USB + QR + 2nd Screen',
                    'WhatsApp support & updates (1 year)',
                  ].map((it) => (
                    <li key={it} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[var(--primary)] shrink-0" /> {it}
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={`${WHATSAPP_BASE}?text=${encodeURIComponent('Je veux activer GymCore Licence Annuelle (290 DT)')}`}
                target="_blank"
                rel="noreferrer"
                className="mt-8 block text-center py-3.5 rounded-2xl glass-pill hover:border-[var(--primary)] font-bold text-sm transition"
              >
                Order via WhatsApp
              </a>
            </TiltGlassCard>

            <TiltGlassCard className="p-8 flex flex-col justify-between border-2 border-[var(--primary)]/60">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
                    Lifetime License
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[var(--primary)] text-slate-950">
                    BEST VALUE
                  </span>
                </div>
                <div className="text-4xl font-black">
                  590 DT <span className="text-sm font-normal opacity-60">one-time</span>
                </div>
                <div className="text-xs opacity-60 mt-1">(~199 USD one-time international)</div>
                <ul className="mt-6 space-y-3 text-sm text-slate-100">
                  {[
                    'Pay once, zero monthly subscriptions',
                    '100% offline lifetime PC activation key',
                    'Assisted setup (AnyDesk / on-site)',
                    'ZKTeco configuration & logo auto-branding',
                  ].map((it) => (
                    <li key={it} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[var(--primary)] shrink-0" /> {it}
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={`${WHATSAPP_BASE}?text=${encodeURIComponent('Je veux activer GymCore Licence A Vie (590 DT)')}`}
                target="_blank"
                rel="noreferrer"
                className="mt-8 block text-center py-3.5 rounded-2xl btn-liquid text-sm"
              >
                Get Lifetime License
              </a>
            </TiltGlassCard>
          </div>
        </section>

        <footer className="border-t border-white/10 py-10 pb-24 text-center text-xs text-slate-500">
          © 2026 GymCore — Offline Gym Administration & Fingerprint Access Control.
        </footer>
      </main>

      {/* Floating Interactive Keyboard Shortcuts Liquid Glass Dock */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 hidden sm:flex items-center gap-3 glass-panel px-4 py-2 rounded-full text-[11px]"
      >
        <Keyboard className="w-3.5 h-3.5 text-[var(--primary)]" />
        <button onClick={cyclePalette} className="flex items-center gap-1 hover:text-white transition">
          <kbd className={`kbd-key px-1.5 py-0.5 rounded font-mono ${activeKey === 'C' ? 'text-[var(--primary)] scale-110' : ''}`}>C</kbd>
          <span className="opacity-75">Theme</span>
        </button>
        <button onClick={triggerScan} className="flex items-center gap-1 hover:text-white transition">
          <kbd className={`kbd-key px-1.5 py-0.5 rounded font-mono ${activeKey === 'S' ? 'text-[var(--primary)] scale-110' : ''}`}>S</kbd>
          <span className="opacity-75">Scan</span>
        </button>
        <button onClick={cycleLang} className="flex items-center gap-1 hover:text-white transition">
          <kbd className={`kbd-key px-1.5 py-0.5 rounded font-mono ${activeKey === 'L' ? 'text-[var(--primary)] scale-110' : ''}`}>L</kbd>
          <span className="opacity-75">Lang</span>
        </button>
        <span className="opacity-50">|</span>
        <span className="flex items-center gap-1 opacity-75">
          <kbd className="kbd-key px-1.5 py-0.5 rounded font-mono">1-5</kbd> Sections
        </span>
      </motion.div>
    </div>
  );
}
