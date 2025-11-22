"use client";

import { motion } from "framer-motion";

interface HandWrittenTitleProps {
    title?: string;
    className?: string;
    compact?: boolean; // For use in plate center
}

function HandWrittenTitle({
    title = "Hand Written",
    className = "",
    compact = false,
}: HandWrittenTitleProps) {
    // Compact version for plate center
    if (compact) {
        return (
            <div className={`relative w-full h-full flex items-center justify-center ${className}`}>
                {/* Text content */}
                <div className="relative text-center flex flex-col items-center justify-center px-4 py-2">
                    <motion.h1
                        className="text-[#444444] tracking-tighter font-bold"
                        style={{ fontSize: 'clamp(3.6rem, 6.4vw, 9.6rem)' }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                    >
                        {title}
                    </motion.h1>
                </div>
            </div>
        );
    }

    // Full version
    return (
        <div className={`relative w-full max-w-4xl mx-auto py-24 ${className}`}>
            <div className="absolute inset-0">
                <motion.svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 1200 600"
                    initial="hidden"
                    animate="visible"
                    className="w-full h-full"
                >
                    <title>{title}</title>
                    <motion.path
                        d="M 950 90 
                           C 1250 300, 1050 480, 600 520
                           C 250 520, 150 480, 150 300
                           C 150 120, 350 80, 600 80
                           C 850 80, 950 180, 950 180"
                        fill="none"
                        strokeWidth="12"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        
                        className="text-black dark:text-white opacity-90"
                    />
                </motion.svg>
            </div>
            <div className="relative text-center z-10 flex flex-col items-center justify-center">
                <motion.h1
                    className="text-4xl md:text-6xl text-black dark:text-white tracking-tighter flex items-center gap-2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                >
                    {title}
                </motion.h1>
            </div>
        </div>
    );
}

export { HandWrittenTitle }

