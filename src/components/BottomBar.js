import React, { useState } from 'react';
import Socials from "./Socials";
import { motion, AnimatePresence } from "framer-motion";
import Music from './Music';
import StartMenu from './StartMenu';
import { Tooltip, TooltipTrigger, TooltipContent } from './ui/tooltip';
import { TooltipProvider } from '@radix-ui/react-tooltip';


export default function BottomBar({ BrowserActive, handleBrowserVisibility, onPowerAction }) {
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
        setStartMenuActive(!startMenuActive)
    }

    return (
        <>
            <div className='bottom-0 h-14 bg-black flex z-30 absolute items-center inset-x-0 bg-opacity-50 justify-between'>
                <div className='flex ml-4 gap-x-2'>
                    <div className='hover:bg-opacity-50 transition duration-150 ease-in-out hover:bg-neutral-700 rounded-full p-1.5 w-14 h-12 flex items-center' onClick={handleStartMenuCick}>
                        <img src="/Rose.png" className='p-1'></img>
                    </div>
                    {BrowserActive && (
                        <div className='hover:bg-opacity-50 transition duration-150 ease-in-out hover:bg-neutral-700 rounded-full p-1.5 w-14 h-12 flex items-center' onClick={handleBrowserVisibility}>
                            <img src="/firefox.png" className='p-1'></img>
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
                                <div className='hover:bg-opacity-50 transition duration-150 ease-in-out hover:bg-neutral-700 rounded-full w-12 h-12 flex items-center justify-center' onClick={handleEthernetClick}>
                                    <img src="/etherneticon_edit.png" className='object-scale-down h-9' ></img>
                                </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-black text-white">
                                My socials
                            </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger>
                                <div className='hover:bg-opacity-50 transition duration-150 ease-in-out hover:bg-neutral-700 rounded-full w-12 h-12 flex items-center justify-center' onClick={handleMusicClick}>
                                    <img src="/speakericon.png" className='object-scale-down h-7' ></img>
                                </div>
                            </TooltipTrigger>
                            <TooltipContent className="bg-black text-white">
                                My music taste (DnB)
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <div className='hover:bg-opacity-50 transition duration-150 ease-in-out hover:bg-neutral-700 rounded-full p-2 flex items-center'>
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
                        <StartMenu onPowerAction={(action) => {
                            setStartMenuActive(false)
                            onPowerAction?.(action)
                        }} />
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
