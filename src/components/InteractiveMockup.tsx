import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Fingerprint,
  CheckCircle2,
  XCircle,
  Users,
  TrendingUp,
  AlertTriangle,
  Palette,
  Sparkles,
} from 'lucide-react';

export interface ScanDemo {
  id: number;
  name: string;
  plan: string;
  granted: boolean;
  reason: string;
  daysLeft: number;
}

interface Props {
  brandName: string;
  scan: ScanDemo | null;
  onTriggerScan: () => void;
  onCyclePalette: () => void;
}

export const InteractiveMockup: React.FC<Props> = ({ brandName, scan, onTriggerScan, onCyclePalette }) => {
  return (
    <div className="glass-panel rounded-[32px] p-4 sm:p-6 relative overflow-hidden shadow-2xl border border-white/20">
      {/* macOS / iOS window bar */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-400/90" />
          <span className="w-3 h-3 rounded-full bg-amber-400/90" />
          <span className="w-3 h-3 rounded-full bg-emerald-400/90" />
          <span className="ml-3 text-xs font-semibold opacity-70">{brandName} — GymCore Liquid Glass OS</span>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={onCyclePalette}
            className="glass-pill px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 hover:border-[var(--primary)]"
          >
            <Palette className="w-3.5 h-3.5 text-[var(--primary)]" />
            Auto-Color <kbd className="kbd-key px-1.5 rounded text-[10px] ml-0.5">C</kbd>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            onClick={onTriggerScan}
            className="btn-liquid px-3 py-1 rounded-full text-[11px] flex items-center gap-1.5"
          >
            <Fingerprint className="w-3.5 h-3.5" />
            Test Scan <kbd className="bg-black/20 px-1.5 rounded text-[10px] ml-0.5">S</kbd>
          </motion.button>
        </div>
      </div>

      {/* Mockup Body */}
      <div className="grid grid-cols-12 gap-4 text-left">
        {/* Mini Glass Sidebar */}
        <div className="hidden sm:flex col-span-3 flex-col gap-2 glass-pill rounded-2xl p-3">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-slate-950 text-sm"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))' }}
            >
              G
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{brandName}</div>
              <div className="text-[9px] opacity-60">100% OFFLINE</div>
            </div>
          </div>
          {['Dashboard', 'Check-In & ZKTeco', 'Adherents', 'Caisse & Finance', 'Mini POS', 'Staff & RBAC'].map(
            (item, i) => (
              <div
                key={item}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                  i === 0 ? 'btn-liquid' : 'opacity-65 hover:bg-white/5'
                }`}
              >
                {item}
              </div>
            )
          )}
        </div>

        {/* Main Mockup Dashboard */}
        <div className="col-span-12 sm:col-span-9 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="glass-pill rounded-2xl p-3">
              <div className="flex items-center justify-between text-[10px] opacity-65">
                <span>ACTIVE</span>
                <Users className="w-3.5 h-3.5 text-[var(--primary)]" />
              </div>
              <div className="text-2xl font-black mt-1">348</div>
              <div className="text-[10px] text-emerald-400">+18 this week</div>
            </div>
            <div className="glass-pill rounded-2xl p-3">
              <div className="flex items-center justify-between text-[10px] opacity-65">
                <span>TODAY CHECK-INS</span>
                <Fingerprint className="w-3.5 h-3.5 text-[var(--secondary)]" />
              </div>
              <div className="text-2xl font-black mt-1">127</div>
              <div className="text-[10px] opacity-60">ZKTeco LAN Online</div>
            </div>
            <div className="glass-pill rounded-2xl p-3">
              <div className="flex items-center justify-between text-[10px] opacity-65">
                <span>MONTH NET</span>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-xl font-black mt-1 text-[var(--primary)]">14,850 DT</div>
              <div className="text-[10px] opacity-60">Caisse balanced</div>
            </div>
          </div>

          {/* Animated Bars */}
          <div className="glass-pill rounded-2xl p-4">
            <div className="flex items-center justify-between text-[11px] mb-3">
              <span className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" /> Revenue Pulse (Last 7 Days)
              </span>
              <span className="opacity-50 font-mono">LOCAL SQLITE</span>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-24">
              {[42, 68, 55, 84, 72, 95, 88].map((h, idx) => (
                <motion.div
                  key={idx}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${h}%` }}
                  viewport={{ once: false }}
                  transition={{ duration: 0.7, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-t-xl w-full"
                  style={{
                    background: 'linear-gradient(180deg, var(--primary), var(--secondary))',
                    opacity: 0.85,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Animated Check-In Toast inside Mockup */}
      <AnimatePresence>
        {scan && (
          <motion.div
            key={scan.id}
            initial={{ opacity: 0, y: 26, scale: 0.9, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 16, scale: 0.92, filter: 'blur(6px)' }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className={`absolute bottom-5 right-5 w-72 rounded-2xl p-3.5 border backdrop-blur-2xl shadow-2xl ${
              scan.granted
                ? 'bg-emerald-950/85 border-emerald-400/60 text-white'
                : 'bg-rose-950/90 border-rose-400/60 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                {scan.granted ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-300" />
                )}
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[10px] font-black tracking-wider uppercase">
                  {scan.granted ? 'ACCESS GRANTED — DOOR UNLOCKED' : 'ACCESS DENIED'}
                </div>
                <div className="font-bold text-sm truncate">{scan.name}</div>
                <div className="text-[11px] opacity-80 flex items-center gap-1">
                  {!scan.granted && <AlertTriangle className="w-3 h-3 text-amber-300" />}
                  {scan.reason}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
