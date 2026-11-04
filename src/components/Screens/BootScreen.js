"use client"
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion'
import useIsMobile from '@/functions/useIsMobile'
import useWindowDimensions from '@/functions/useWindowDimensions.js'

const bootlines = `Brewing coffee\t\t\t\t\t\t[ok]
Adding sugar\t\t\t\t\t\t[ok]
Preparing blahaj\t\t\t\t\t[ok]
Setting up connections\t\t\t\t[ok]
Preparing playlist\t\t\t\t\t[ok]
Gathering Projects\t\t\t\t\t[ok]
Applying inclusive CSS styles\t\t[ok]
Updating pronoun preferences\t\t[ok]
Synchronizing rainbow stickers\t\t[ok]
Optimizing self-care routines\t\t[ok]
Installing gender-affirming patches\t[ok]
Authenticating true self\t\t\t[ok]
Loading empowerment protocols\t\t[ok]
Initializing confidence boost\t\t[ok]
Integrating diversity modules\t\t[ok]
Deploying positivity framework\t\t[ok]`.split('\n');

const BOOTLINES_DURATION = 2.9;
const LOADING_HOLD = 1.3;

const getRandomDelay = (min, max) => Math.random() * (max - min) + min;

export default function BootScreenAnim({ onComplete }) {
  const [loadingText, setLoadingText] = useState('loading');
  const [phase, setPhase] = useState('lines');
  const { width, height } = useWindowDimensions();
  const isMobile = useIsMobile()
  const imgposX = Math.trunc(width / 2);
  const imgposY = Math.trunc((height / 2) - 80);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingText(prev => (prev === 'loading...' ? 'loading' : prev + '.'));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const [delays] = useState(() => {
    const cumulative = [];
    for (let i = 0; i < bootlines.length; i++) {
      cumulative.push((cumulative[i - 1] ?? 0) + getRandomDelay(0.05, 0.25));
    }
    const total = cumulative[cumulative.length - 1];
    return cumulative.map(d => (d / total) * BOOTLINES_DURATION);
  });

  const lastLineIndex = bootlines.length - 1;

  const logoVariants = {
    corner: (initialScale) => ({ opacity: 1, scale: initialScale, x: 0, y: 0 }),
    center: { opacity: 1, scale: 1, x: -imgposX, y: imgposY, transition: { duration: 1.25 } },
  };

  return (
    <motion.div
      initial="visible"
      animate={phase === 'exit' ? 'hidden' : 'visible'}
      variants={{
        visible: { opacity: 1 },
        hidden: { opacity: 0, transition: { duration: 0.5, delay: LOADING_HOLD } },
      }}
      onAnimationComplete={(definition) => {
        if (definition === 'hidden') onComplete?.();
      }}
      className="bg-black"
    >
      <motion.img
        custom={0.5}
        variants={logoVariants}
        initial="corner"
        animate={phase === 'lines' ? 'corner' : 'center'}
        src="/Rose.png"
        className="w-40 absolute -right-4 -top-5 hidden font-mono md:block"
      ></motion.img>

      <motion.img
        custom={0.3}
        variants={logoVariants}
        initial="corner"
        animate={phase === 'lines' ? 'corner' : 'center'}
        src="/Rose.png"
        className="w-40 absolute -right-8 -top-10 font-mono md:hidden block"
      ></motion.img>

      {phase === 'lines' ? (
        <div>
          {bootlines.map((el, i) => (
            <motion.pre
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.05,
                delay: delays[i],
              }}
              onAnimationComplete={i === lastLineIndex ? () => setPhase('logo') : undefined}
              key={i}
              className="text-[10px] lg:text-xl pt-2 pl-2 absolute"
              style={{
                top: isMobile ? `${i * 1.5}rem` : `${i * 2}rem`
              }}
            >
              {el.includes('ok') ? (
                <>
                  {el.split('ok')[0]}
                  <span className="text-green-500">ok</span>
                  {el.split('ok')[1]}
                </>
              ) : (
                el + "\n"
              )}
            </motion.pre>
          ))}
        </div>
      ) : (
        <div className="flex min-h-screen flex-col items-center justify-center">
          <div className="flex flex-row items-center justify-center ">
            <img src="/Rose.png" className="w-40 opacity-0" />
            <motion.div initial={{ opacity: 0, }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 1.5 }}>
              <p className="ml-4 text-3xl font-sans font-bold">RoseOs</p>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, }}
            animate={{ opacity: 1, scale: 1, }}
            transition={{ duration: 0.2, delay: 2 }}
            onAnimationComplete={() => setPhase('exit')}>
            <p className="mt-4 text-xs md:text-base font-thin font-mono">{loadingText}</p>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
