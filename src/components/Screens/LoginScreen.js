"use client"
import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import Rose_Headpat from "../../../public/Rose_Headpat.png"
import Image from 'next/image';
import { Input } from '../ui/input';
import { motion, useAnimationControls, animate } from 'framer-motion'


const currentDateTime = new Date()
const displayTime = new String(currentDateTime.getHours().toString().padStart(2, '0') + ":" + currentDateTime.getMinutes().toString().padStart(2, '0'))
const passwordCharArray = "BlahajOnSale".split("");

export default function LoginScreenAnim({onComplete}) {
  const [displayPassword, setDisplayPassword] = useState('');
  const arrowControls = useAnimationControls()
  const UIChangeControls = useAnimationControls()
  const backgroundblurControls = useAnimationControls()

  useEffect(() => {
    let cancelled = false;
    const charCount = passwordCharArray.length;
    const gaps = passwordCharArray.map(() => Math.random() * 0.2 + 0.05);
    const typingDuration = gaps.reduce((sum, gap) => sum + gap, 0);
    let elapsed = 0;
    const times = [0, ...gaps.map(gap => (elapsed += gap) / typingDuration)];
    const keyframes = Array.from({ length: charCount + 1 }, (_, i) => i);

    const typing = animate(0, keyframes, {
      duration: typingDuration,
      times,
      ease: "linear",
      onUpdate: (latest) => {
        setDisplayPassword(passwordCharArray.slice(0, Math.floor(latest)).join(''));
      },
    });

    const runSequence = async () => {
      await typing;
      if (cancelled) return;
      setDisplayPassword(passwordCharArray.join(''));

      await arrowControls.start({
        color: ["#ffffff", "#c98fa4", "#ffffff"],
        opacity: [1, 0.5, 1],
        scale: [1, 0.7, 1],
        transition: { delay: 0.5, duration: 0.3, ease: "easeInOut" }
      });
      if (cancelled) return;

      const fadeUI = UIChangeControls.start({
        opacity: [1, 0],
        transition: { delay: 0.2, duration: 0.5, ease: "easeOut" }
      });
      const unblur = backgroundblurControls.start({
        filter: "blur(0px)",
        transition: { delay: 0.55, duration: 0.5 }
      });
      await Promise.all([fadeUI, unblur]);
      if (cancelled) return;

      onComplete?.();
    };
    runSequence();

    return () => {
      cancelled = true;
      typing.stop();
      arrowControls.stop();
      UIChangeControls.stop();
      backgroundblurControls.stop();
    };
  }, []);

  return (
    <div className="relative h-screen">
      <motion.div animate={backgroundblurControls} className="absolute inset-0 bg-[url('/Rosey-stars.png')] bg-cover bg-center blur-md" />
      <motion.div animate={UIChangeControls} className="relative flex space-y-4 flex-col items-center justify-center h-full">
        <div className='font-mono text-7xl md:text-9xl text-rose-100 opacity-80 h-full pt-36'> {displayTime} </div>
        <div className='pb-5'>
          <div className='bg-black/20 rounded-full'>
            <Image className='rounded-full' src={Rose_Headpat} width={150} height={150} alt='RoseOC'/>
            {/* <User className='rounded-full' size={150}/> */}
          </div>
        </div>
        <div className='space-y-3 h-full flex flex-col items-center text-xl'>
          <p>Rose van Leeuwen</p>
          <div className='relative m-5 flex items-center'>
            <Input
              value={displayPassword}
              type="password"
              className='w-56 bg-neutral-800 rounded-full text-white bg-transparent/20 p-2 inline-block'
              readOnly
            />
            <motion.div animate={arrowControls}
              className='absolute inline-block justify-self-end ml-48'>
              <ArrowRight id='arrow' color='#ffffff' className='' />

            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
