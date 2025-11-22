import React from 'react'
import { motion } from 'framer-motion'
import { cn } from "@/lib/utils"

interface TextItem {
    text: string;
    image: string;
    svgIcon?: string; // Optional SVG path for icon instead of text
}

interface CircularRevealHeadingProps {
    items: TextItem[];
    centerText: React.ReactNode;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}

const sizeConfig = {
    sm: {
        container: 'h-[475px] w-[475px]',
        fontSize: 'text-[7px]',
        tracking: 'tracking-[0.1em]',
        radius: 153,
        gap: 40,
        imageSize: 'w-[75%] h-[75%]',
        textStyle: 'font-medium'
    },
    md: {
        container: 'h-[634px] w-[634px]',
        fontSize: 'text-[8px]',
        tracking: 'tracking-[0.12em]',
        radius: 153,
        gap: 30,
        imageSize: 'w-[75%] h-[75%]',
        textStyle: 'font-medium',
    },
    lg: {
        container: 'h-[792px] w-[792px]',
        fontSize: 'text-[10px]',
        tracking: 'tracking-[0.15em]',
        radius: 153,
        gap: 20,
        imageSize: 'w-[75%] h-[75%]',
        textStyle: 'font-medium'
    }
};


export const CircularRevealHeading = ({
    items,
    centerText,
    className,
    size = 'md'
}: CircularRevealHeadingProps) => {
    const config = sizeConfig[size];

    const createTextSegments = () => {
        const totalItems = items.length;
        const totalGapDegrees = config.gap * totalItems; // Total space for gaps
        const availableDegrees = 360 - totalGapDegrees; // Remaining space for text
        const segmentDegrees = availableDegrees / totalItems; // Space per text segment
        return items.map((item, index) => {
            const startPosition = index * (segmentDegrees + config.gap);
            const startOffset = `${(startPosition / 360) * 100}%`;
            // Центр сегмента для позиционирования иконки - используем ту же логику, что и для текста
            // Текст начинается с startPosition, поэтому центр будет startPosition + segmentDegrees/2
            const centerPosition = startPosition + segmentDegrees / 2;
            const centerAngle = (centerPosition * Math.PI) / 180;
            const radius = config.radius;
            // SVG viewBox: 0 0 400 400, центр в (200, 200)
            // Угол начинается сверху (0°), поэтому вычитаем π/2 чтобы начать с верха
            const x = 200 + radius * Math.cos(centerAngle - Math.PI / 2);
            const y = 200 + radius * Math.sin(centerAngle - Math.PI / 2);
            
            // If item has SVG icon, render it instead of text
            if (item.svgIcon) {
                const iconSize = 120; // Увеличенный размер иконки
                const iconOffset = iconSize / 2;
                return (
                    <g key={`icon-${index}`}>
                        {/* Пустой текст для сохранения позиции на кривой */}
                        <text
                            className={cn(
                                config.fontSize,
                                config.tracking,
                                config.textStyle,
                                "uppercase transition-all duration-300"
                            )}
                            style={{
                                filter: 'url(#textShadow)',
                                transition: 'all 0.3s ease',
                                opacity: 0,
                                pointerEvents: 'none'
                            }}
                        >
                            <textPath
                                href="#curve"
                                className="fill-[url(#textGradient)]"
                                startOffset={startOffset}
                                textLength={`${segmentDegrees * 1.8}`}
                                lengthAdjust="spacingAndGlyphs"
                            >
                                {item.text}
                            </textPath>
                        </text>
                        {/* Иконка в центре сегмента */}
                        <g
                            transform={`translate(${x}, ${y})`}
                        >
                            <image
                                href={item.svgIcon}
                                x={-iconOffset}
                                y={-iconOffset}
                                width={iconSize}
                                height={iconSize}
                                preserveAspectRatio="xMidYMid meet"
                            />
                        </g>
                    </g>
                );
            }
            
            return (
                <g key={index}>
                    <text
                        className={cn(
                            config.fontSize,
                            config.tracking,
                            config.textStyle,
                            "uppercase transition-all duration-300"
                        )}
                        style={{
                            filter: 'url(#textShadow)',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        <textPath
                            href="#curve"
                            className="fill-[url(#textGradient)] hover:fill-[#2d3436]"
                            startOffset={startOffset}
                            textLength={`${segmentDegrees * 1.8}`}
                            lengthAdjust="spacingAndGlyphs"
                        >
                            {item.text}
                        </textPath>
                    </text>
                </g>
            );
        });
    };

    return (
        <>
            <motion.div
                whileHover={{
                    boxShadow: "20px 20px 40px #bebebe, -20px -20px 40px #ffffff"
                }}
                whileTap={{ scale: 0.98 }}
                animate={{ y: [0, -8, 0] }}
                transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className={cn(
                    "relative overflow-hidden",
                    config.container,
                    "rounded-full bg-[#e6e6e6]",
                    "shadow-[16px_16px_32px_#bebebe,-16px_-16px_32px_#ffffff]",
                    "transition-all duration-500 ease-out",
                    className
                )}
                style={{
                    willChange: 'transform',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'translateZ(0)',
                    WebkitTransform: 'translateZ(0)'
                }}
            >
                <motion.div
                    className="absolute inset-[2px] rounded-full bg-[#e6e6e6]"
                    style={{
                        boxShadow: "inset 6px 6px 12px #d1d1d1, inset -6px -6px 12px #ffffff"
                    }}
                />

                <motion.div
                    className="absolute inset-[12px] rounded-full bg-[#e6e6e6]"
                    style={{
                        boxShadow: "inset 4px 4px 8px #d1d1d1, inset -4px -4px 8px #ffffff"
                    }}
                />

                <motion.div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                        className="relative z-10 p-6 rounded-3xl bg-[#e6e6e6]"
                        whileHover={{
                            boxShadow: "inset 3px 3px 6px #d1d1d1, inset -3px -3px 6px #ffffff"
                        }}
                    >
                        {centerText}
                    </motion.div>
                </motion.div>

                <div
                    className="absolute inset-0 plate-rotate"
                    style={{
                        transform: 'translateZ(0)',
                        WebkitTransform: 'translateZ(0)'
                    }}
                >
                    <svg 
                        viewBox="0 0 400 400" 
                        className="w-full h-full"
                        style={{
                            shapeRendering: 'optimizeSpeed',
                            imageRendering: 'optimizeSpeed'
                        }}
                    >
                        <defs>
                            <linearGradient id="textGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#666666" />
                                <stop offset="100%" stopColor="#444444" />
                            </linearGradient>
                            <filter id="textShadow">
                                <feDropShadow dx="1" dy="1" stdDeviation="1" floodColor="#000000" floodOpacity="0.3" />
                            </filter>
                        </defs>
                        <path
                            id="curve"
                            fill="none"
                            d={`M 200,200 m -${config.radius},0 a ${config.radius},${config.radius} 0 1,1 ${config.radius * 2},0 a ${config.radius},${config.radius} 0 1,1 -${config.radius * 2},0`}
                        />
                        {createTextSegments()}
                    </svg>
                </div>
            </motion.div>
        </>
    );
};

