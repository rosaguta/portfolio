"use client"
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion'
import { Power } from 'lucide-react';
const MESSAGE_HOLD = 1.8;
const formatTime = (date) =>
  date.getHours().toString().padStart(2, '0') + ":" + date.getMinutes().toString().padStart(2, '0');

function Spinner() {
  return (
    <motion.div
      className="w-8 h-8 rounded-full border-2 border-rose-200/20 border-t-rose-300"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
    />
  );
}

function PowerSequenceScreen({ message, onComplete }) {

  const [phase, setPhase] = useState('enter');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      onAnimationComplete={() => setPhase(prev => (prev === 'enter' ? 'message' : prev))}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center cursor-wait"
    >
      <motion.div
        initial="hidden"
        animate={phase === 'message' ? 'visible' : 'hidden'}
        variants={{
          hidden: { opacity: 0, transition: { duration: 0.5, delay: phase === 'exit' ? MESSAGE_HOLD : 0 } },
          visible: { opacity: 1, transition: { duration: 0.5 } },
        }}
        onAnimationComplete={(definition) => {
          if (definition === 'visible') setPhase('exit');
          else if (phase === 'exit') onComplete?.();
        }}
        className="flex flex-col items-center gap-6"
      >
        <img src="/Rose.png" className="w-28" alt="" />
        <div className="flex items-center gap-3">
          <Spinner />
          <p className="font-mono text-sm md:text-lg">{message}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ShutdownScreen({ onComplete }) {
  return <PowerSequenceScreen message="Shutting down..." onComplete={onComplete} />;
}

export function RestartScreen({ onComplete }) {
  return <PowerSequenceScreen message="Restarting..." onComplete={onComplete} />;
}

export function OffScreen({ onPowerOn }) {
  const [poweringOn, setPoweringOn] = useState(false);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center">
      <motion.button
        type="button"
        aria-label="Power on"
        disabled={poweringOn}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={poweringOn ? { opacity: 0, scale: 0.8 } : { opacity: 1, scale: 1 }}
        transition={{ duration: poweringOn ? 0.3 : 1.2, delay: poweringOn ? 0 : 0.5 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setPoweringOn(true)}
        onAnimationComplete={() => { if (poweringOn) onPowerOn?.(); }}
        className="flex flex-col items-center gap-4 text-neutral-500 hover:text-rose-300 transition-colors"
      >
        <span className="rounded-full border border-current p-5">
          <Power strokeWidth={3} size={50} />
        </span>
        <span className="font-mono text-xs md:text-sm">Press to power on</span>
      </motion.button>
    </div>
  );
}
export function SleepScreen({ onWake }) {
  const [time, setTime] = useState(() => formatTime(new Date()));
  const [state, setState] = useState('asleep'); // 'asleep' | 'waking'

  useEffect(() => {
    const interval = setInterval(() => setTime(formatTime(new Date())), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const wake = () => setState('waking');
    window.addEventListener('keydown', wake);
    return () => window.removeEventListener('keydown', wake);
  }, []);

  return (
    <motion.div
      initial="awake"
      animate={state === 'waking' ? 'awake' : 'asleep'}
      variants={{
        asleep: { opacity: 1, transition: { duration: 1.2, ease: "easeInOut" } },
        awake: { opacity: 0, transition: { duration: 0.4, ease: "easeOut" } },
      }}
      onAnimationComplete={(definition) => {
        if (definition === 'awake' && state === 'waking') onWake?.();
      }}
      onClick={() => setState('waking')}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center cursor-pointer select-none"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.35 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="flex flex-col items-center gap-3 text-rose-100"
      >
        <p className="font-mono text-6xl md:text-8xl">{time}</p>
        <motion.p
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="font-mono text-xs md:text-sm"
        >
          Click or press any key to wake
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
