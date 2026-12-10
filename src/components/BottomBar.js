import React, { useState } from 'react';
import Socials from "./Socials";
import { motion, AnimatePresence } from "framer-motion";
import Music from './Music';
import StartMenu from './StartMenu';
import { Tooltip, TooltipTrigger, TooltipContent } from './ui/tooltip';
import { TooltipProvider } from '@radix-ui/react-tooltip';


export default function BottomBar({ BrowserActive, BrowserMinimized, handleBrowserVisibility, onPowerAction, introAnimation, onToggleIntroAnimation }) {
    const [socialActive, setSocialActive] = useState(false);
    const [musicActive, setMusicActive] = useState(false)
    const [startMenuActive, setStartMenuActive] = useState(false)
    let date = new Date().toLocaleDateString();

    const handleEthernetClick = () => {
        setMusicActive(false)
        setSocialActive(!socialActive);
    };
    const handleMusicClick = () => {
        setSocialActive(false)
        setMusicActive(!musicActive)
    }
    const handleStartMenuCick = () => {
        setSocialActive(false)
        setMusicActive(false)
        setStartMenuActive(!startMenuActive)
    }

    return (
        <>
            <div className='bottom-0 h-14 bg-black/50 backdrop-blur-xs flex z-30 absolute items-center inset-x-0 justify-between'>
                <div className='flex ml-4 gap-x-2'>
                    <div className='transition duration-150 ease-in-out hover:bg-neutral-700/50 rounded-full p-1.5 w-14 h-12 flex items-center cursor-pointer' onClick={handleStartMenuCick}>
                        <img src="/Rose.png" className='p-1'></img>
                    </div>
                    {BrowserActive && (
                        <div className='relative transition duration-150 ease-in-out hover:bg-neutral-700/50 rounded-full p-1.5 w-14 h-12 flex items-center cursor-pointer' onClick={handleBrowserVisibility} title={BrowserMinimized ? 'Show window' : 'Minimize window'}>
                            <img src="/firefox.png" className='p-1'></img>
                            <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-1 rounded-full bg-pink-400 transition-all ${BrowserMinimized ? 'w-1.5 opacity-60' : 'w-4'}`} />
                        </div>
                    )}
                </div>
                <div className='flex mr-4 '>
                    <TooltipProvider delayDuration={50}>
                        <Tooltip>
                            <TooltipTrigger>
                                <div className='flex items-center w-20 h-12'>
                                    <p className=''>NLD/ENG</p>
                                </div>
                            </TooltipTrigger >
                            <TooltipContent className="bg-black text-white">
                                Languages I can speak
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger>
                                <div className='transition duration-150 ease-in-out hover:bg-neutral-700/50 rounded-full w-12 h-12 flex items-center justify-center' onClick={handleEthernetClick}>
                                    <img src="/etherneticon_edit.png" className='object-scale-down h-9' ></img>
                                </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-black text-white">
                                My socials
                            </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger>
                                <div className='transition duration-150 ease-in-out hover:bg-neutral-700/50 rounded-full w-12 h-12 flex items-center justify-center' onClick={handleMusicClick}>
                                    <img src="/speakericon.png" className='object-scale-down h-7' ></img>
                                </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-black text-white">
                                My music taste (DnB)
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <div className='transition duration-150 ease-in-out hover:bg-neutral-700/50 rounded-full p-2 flex items-center'>
                        <p className='text-lg'>{date}</p>
                    </div>
                </div>
            </div>
            <AnimatePresence>
                {socialActive && (
                    <motion.div
                        initial={{ y: 25, opacity: 0.25 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 25, opacity: 0 }}
                        transition={{ duration: 0.20 }}
                        className="bottom-20 right-12 absolute z-40">
                        <Socials />
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {musicActive && (
                    <motion.div initial={{ y: 25, opacity: 0.25 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 25, opacity: 0 }}
                        transition={{ duration: 0.20 }}
                        className="bottom-20 right-10 absolute z-40">
                        <Music />

                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {startMenuActive && (
                    <motion.div initial={{ y: 25, opacity: 0.25 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 25, opacity: 0 }}
                        transition={{ duration: 0.20 }}
                        className='bottom-20 left-10 absolute z-40'>
                        <StartMenu introAnimation={introAnimation} onToggleIntroAnimation={onToggleIntroAnimation} onPowerAction={(action) => {
                            setStartMenuActive(false)
                            onPowerAction?.(action)
                        }} />
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
