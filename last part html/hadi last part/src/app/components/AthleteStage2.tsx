import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import crossfitImg from '../../imports/IMG_1819__1_.JPG';
import hyroxImg from '../../imports/IMG_2612.JPG';
import basketballImg from '../../imports/basketball_sport.png';
import footballImg from '../../imports/football_new.png';
import handballImg from '../../imports/handball_sport.png';
import trackImg from '../../imports/track_sport.png';
import volleyballImg from '../../imports/volleyball_sport.png';
import swimmingImg from '../../imports/swimming_sport.png';
import squashImg from '../../imports/squash_sport.png';
import taekwondoImg from '../../imports/taekwondo_sport.png';
import martialartsImg from '../../imports/martialarts_sport.png';

const conditioningPlaceholder = "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80";

const subSportsList = [
  { id: 'basketball', title: 'BASKETBALL', image: basketballImg, delay: 0.0, blend: 'normal' },
  { id: 'football', title: 'FOOTBALL', image: footballImg, delay: 0.05, blend: 'normal' },
  { id: 'handball', title: 'HANDBALL', image: handballImg, delay: 0.1, blend: 'normal' },
  { id: 'track', title: 'TRACK & FIELD', image: trackImg, delay: 0.15, blend: 'normal' },
  { id: 'volleyball', title: 'VOLLEYBALL', image: volleyballImg, delay: 0.2, blend: 'normal' },
  { id: 'swimming', title: 'SWIMMING', image: swimmingImg, delay: 0.25, blend: 'normal' },
  { id: 'squash', title: 'SQUASH', image: squashImg, delay: 0.3, blend: 'normal' },
  { id: 'taekwondo', title: 'TAEKWONDO', image: taekwondoImg, delay: 0.35, blend: 'normal' },
  { id: 'martialarts', title: 'MARTIAL ARTS', image: martialartsImg, delay: 0.4, blend: 'normal' }
];

// Generate subtle floating particles for the PS5 aesthetic
const particles = Array.from({ length: 45 }).map((_, i) => ({
  id: `p-${i}`,
  size: Math.random() * 3 + 1.5, // Slightly larger particles
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  duration: Math.random() * 20 + 20, // Slower movement
  delay: Math.random() * -20,
  xMove: (Math.random() - 0.5) * 50,
}));

interface AthleteStage2Props {
  onComplete: (data: { category: string, specificSport: string }) => void;
}

const syncTransition = { duration: 0.8, ease: [0.22, 1, 0.36, 1] };

export function AthleteStage2({ onComplete }: AthleteStage2Props) {
  const [selectedSport, setSelectedSport] = useState<string | null>(null);
  const [isConditioningExpanded, setIsConditioningExpanded] = useState(false);
  const [selectedSubSport, setSelectedSubSport] = useState<string | null>(null);
  const [customSport, setCustomSport] = useState("");

  const handleSelectSport = (id: string) => {
    if (isConditioningExpanded) return;
    setSelectedSport(id);
  };

  const handleContinue = () => {
    if (selectedSport === 'conditioning' && !isConditioningExpanded) {
      setIsConditioningExpanded(true);
    } else {
      const specific = selectedSport === 'conditioning' 
        ? (selectedSubSport === 'other' ? customSport : selectedSubSport) 
        : selectedSport;
      onComplete({ category: selectedSport || '', specificSport: specific || '' });
    }
  };

  const isContinueVisible = 
    (selectedSport && selectedSport !== 'conditioning') || 
    (selectedSport === 'conditioning' && !isConditioningExpanded) || 
    (isConditioningExpanded && selectedSubSport && (selectedSubSport !== 'other' || customSport.trim().length > 0));

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#0E0D0C]">
      
      {/* CROSSFIT (Left Third) */}
      <motion.button
        initial={{ y: '100%', left: '0%', width: '33.333333%' }}
        animate={{ 
          y: 0, 
          left: isConditioningExpanded ? '-33.333333%' : '0%', 
          width: '33.333333%' 
        }}
        transition={{ 
          y: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0 },
          left: syncTransition,
          width: syncTransition
        }}
        onClick={() => handleSelectSport('crossfit')}
        className={`absolute top-0 bottom-0 overflow-hidden group border-r border-[#1B031F]/50 z-20`}
      >
        <div 
          className={`absolute inset-0 bg-cover bg-center transition-all duration-700
            ${selectedSport === 'crossfit' ? 'scale-105 grayscale-0' : 'grayscale-[40%] group-hover:grayscale-[20%] group-hover:scale-105'}`} 
          style={{ backgroundImage: `url(${crossfitImg})` }} 
        />
        <div className={`absolute inset-0 bg-black transition-opacity duration-500
          ${selectedSport === 'crossfit' ? 'opacity-0' : selectedSport ? 'opacity-60' : 'opacity-40 group-hover:opacity-20'}
        `} />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
           <h2 className={`text-white font-black text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl tracking-[0.1em] md:tracking-[0.15em] drop-shadow-[0_0_20px_rgba(0,0,0,0.9)] transition-all duration-500 text-center
             ${selectedSport === 'crossfit' ? 'scale-110 text-[#B82535]' : 'group-hover:scale-105 group-hover:text-[#B82535]'}
           `}>
             CROSSFIT
           </h2>
        </div>
        
        {/* Selected Overlay Outline */}
        <AnimatePresence>
          {selectedSport === 'crossfit' && (
            <motion.div
              layoutId="selectedOutline"
              className="absolute inset-0 border-4 border-[#B82535] z-10 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
               <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(184,37,53,0.5)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
      
      {/* SPORTS CONDITIONING (Middle Third -> Expands) */}
      <motion.button
        initial={{ y: '-100%', left: '33.333333%', width: '33.333333%' }}
        animate={{ 
          y: 0, 
          left: isConditioningExpanded ? '0%' : '33.333333%', 
          width: isConditioningExpanded ? '100%' : '33.333333%' 
        }}
        transition={{ 
          y: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 },
          left: syncTransition,
          width: syncTransition
        }}
        onClick={() => handleSelectSport('conditioning')}
        className={`absolute top-0 bottom-0 overflow-hidden border-r border-[#1B031F]/50 z-10 ${!isConditioningExpanded ? 'group' : 'cursor-default bg-[#D4B07A]'}`}
      >
        <AnimatePresence>
          {!isConditioningExpanded && (
            <motion.div
              key="conditioning-collapsed"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <div 
                className={`absolute inset-0 bg-cover bg-center transition-all duration-700
                  ${selectedSport === 'conditioning' ? 'scale-105 grayscale-0' : 'grayscale-[40%] group-hover:grayscale-[20%] group-hover:scale-105'}`} 
                style={{ backgroundImage: `url(${conditioningPlaceholder})` }} 
              />
              <div className={`absolute inset-0 bg-black transition-opacity duration-500
                ${selectedSport === 'conditioning' ? 'opacity-0' : selectedSport ? 'opacity-60' : 'opacity-40 group-hover:opacity-20'}
              `} />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
                 <h2 className={`text-white font-black text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl tracking-[0.05em] md:tracking-[0.1em] drop-shadow-[0_0_20px_rgba(0,0,0,0.9)] transition-all duration-500 text-center
                   ${selectedSport === 'conditioning' ? 'scale-110 text-[#B82535]' : 'group-hover:scale-105 group-hover:text-[#B82535]'}
                 `}>
                   SPORTS<br/>CONDITIONING
                 </h2>
              </div>
            </motion.div>
          )}

          {isConditioningExpanded && (
            <motion.div
              key="conditioning-expanded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="absolute inset-0 flex flex-col overflow-hidden"
            >
               {/* SUBTLE ANIMATED BACKGROUND - BEIGE & RED */}
               <div className="absolute inset-0 bg-[#D4B07A] z-0 overflow-hidden pointer-events-none">
                 
                 {/* 1. Giant Ambient Breathing Orbs (Subdued) */}
                 <motion.div
                   className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vh] bg-[#B82535]/40 rounded-[100%] blur-[120px] mix-blend-multiply"
                   animate={{
                     x: ['0%', '10%', '-5%', '0%'],
                     y: ['0%', '-5%', '10%', '0%'],
                     scale: [1, 1.05, 0.95, 1],
                   }}
                   transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                 />
                 <motion.div
                   className="absolute bottom-[-10%] right-[-10%] w-[80vw] h-[80vh] bg-white/50 rounded-[100%] blur-[120px] mix-blend-overlay"
                   animate={{
                     x: ['0%', '-10%', '5%', '0%'],
                     y: ['0%', '10%', '-5%', '0%'],
                     scale: [1, 1.1, 0.9, 1],
                   }}
                   transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                 />

                 {/* 2. Sweeping Energy Ribbons (Simplified & Subtle) */}
                 <motion.svg
                   viewBox="0 0 1000 1000"
                   preserveAspectRatio="none"
                   className="w-[120%] h-[120%] absolute top-[-10%] left-[-10%] opacity-80"
                 >
                   <defs>
                     <linearGradient id="ps5-wave-red" x1="0%" y1="0%" x2="100%" y2="0%">
                       <stop offset="0%" stopColor="#B82535" stopOpacity="0" />
                       <stop offset="50%" stopColor="#B82535" stopOpacity="0.4" />
                       <stop offset="100%" stopColor="#B82535" stopOpacity="0" />
                     </linearGradient>
                     <linearGradient id="ps5-wave-dark" x1="0%" y1="0%" x2="100%" y2="0%">
                       <stop offset="0%" stopColor="#1B031F" stopOpacity="0" />
                       <stop offset="50%" stopColor="#1B031F" stopOpacity="0.15" />
                       <stop offset="100%" stopColor="#1B031F" stopOpacity="0" />
                     </linearGradient>
                   </defs>

                   {/* Smooth Main Red Wave */}
                   <motion.path
                     d="M -200,600 C 300,300 700,800 1200,400"
                     fill="none"
                     stroke="url(#ps5-wave-red)"
                     strokeWidth="6"
                     animate={{ d: ["M -200,600 C 300,300 700,800 1200,400", "M -200,450 C 400,850 600,250 1200,500", "M -200,600 C 300,300 700,800 1200,400"] }}
                     transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                   />
                   
                   {/* Thin Dark Contrast Line */}
                   <motion.path
                     d="M -200,500 C 200,700 800,200 1200,600"
                     fill="none"
                     stroke="url(#ps5-wave-dark)"
                     strokeWidth="3"
                     animate={{ d: ["M -200,500 C 200,700 800,200 1200,600", "M -200,650 C 500,350 600,850 1200,450", "M -200,500 C 200,700 800,200 1200,600"] }}
                     transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                   />

                   {/* Secondary Fine Red Accent Line */}
                   <motion.path
                     d="M -200,550 C 350,450 650,750 1200,450"
                     fill="none"
                     stroke="url(#ps5-wave-red)"
                     strokeWidth="2"
                     animate={{ d: ["M -200,550 C 350,450 650,750 1200,450", "M -200,400 C 450,800 550,300 1200,550", "M -200,550 C 350,450 650,750 1200,450"] }}
                     transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                   />
                 </motion.svg>

                 {/* 3. Ambient Floating Particles (Stardust) */}
                 {particles.map((p) => (
                   <motion.div
                     key={p.id}
                     className="absolute rounded-full bg-white shadow-[0_0_8px_rgba(184,37,53,0.6)] mix-blend-overlay"
                     style={{ width: p.size, height: p.size, left: p.left, top: p.top }}
                     animate={{
                       y: ['0vh', '-30vh'],
                       x: [0, p.xMove],
                       opacity: [0, Math.random() * 0.4 + 0.1, 0],
                       scale: [0, 1.1, 0],
                     }}
                     transition={{
                       duration: p.duration,
                       repeat: Infinity,
                       delay: p.delay,
                       ease: 'easeInOut',
                     }}
                   />
                 ))}
               </div>

               {/* CONTENT WRAPPER */}
               <div className="flex-1 flex flex-col w-full h-full relative z-10 px-8 md:px-12 lg:px-20 pt-16 pb-8 md:pt-20 md:pb-10 gap-6 md:gap-10">
                 
                 {/* 3x3 GRID OF SPORTS (TEXT ONLY) */}
                 <div className="flex-1 grid grid-cols-3 grid-rows-3 w-full gap-x-4 md:gap-x-8 min-h-0">
                   {subSportsList.map((sport, i) => {
                     const isSelected = selectedSubSport === sport.id;
                     
                     // 2D Positioning Logic: Maximize both Horizontal & Vertical bounds
                     const colIndex = i % 3;
                     const rowIndex = Math.floor(i / 3);
                     
                     // Horizontal Alignment
                     const alignFlexX = colIndex === 0 ? 'justify-start' : colIndex === 2 ? 'justify-end' : 'justify-center';
                     const alignText = colIndex === 0 ? 'text-left' : colIndex === 2 ? 'text-right' : 'text-center';
                     
                     // Vertical Alignment
                     const alignFlexY = rowIndex === 0 ? 'items-start' : rowIndex === 2 ? 'items-end' : 'items-center';

                     // Transform Origin Mapping (so text scales correctly without clipping edges)
                     let yOrigin = rowIndex === 0 ? 'top' : rowIndex === 2 ? 'bottom' : '';
                     let xOrigin = colIndex === 0 ? 'left' : colIndex === 2 ? 'right' : '';
                     
                     let originClass = 'origin-center';
                     if (yOrigin && xOrigin) originClass = `origin-${yOrigin}-${xOrigin}`;
                     else if (yOrigin) originClass = `origin-${yOrigin}`;
                     else if (xOrigin) originClass = `origin-${xOrigin}`;

                     return (
                        <motion.div
                          key={sport.id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.8, delay: sport.delay + 0.2, ease: [0.22, 1, 0.36, 1] }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSubSport(sport.id);
                            setCustomSport(""); 
                          }}
                          className={`flex cursor-pointer group ${alignFlexX} ${alignFlexY} relative w-full h-full p-0`}
                        >
                           <motion.div 
                             animate={{ 
                               y: [0, -4, 0],
                               scale: isSelected ? 1.1 : 1
                             }}
                             transition={{ 
                               y: { duration: 5, repeat: Infinity, delay: sport.delay, ease: "easeInOut" },
                               scale: { duration: 0.4 }
                             }}
                             className={`
                               relative w-full h-full flex items-center justify-center transition-all duration-500
                               ${isSelected 
                                  ? 'drop-shadow-[0_20px_45px_rgba(184,37,53,0.6)] scale-[1.35]' 
                                  : 'opacity-100 scale-[1.15] group-hover:scale-[1.3] group-hover:drop-shadow-[0_15px_30px_rgba(0,0,0,0.25)]'}
                             `}
                           >
                             {sport.image ? (
                               <img 
                                 src={sport.image} 
                                 alt={sport.title}
                                 className="max-w-full max-h-full object-contain"
                                 style={{ 
                                   mixBlendMode: sport.blend as any,
                                   filter: isSelected ? 'brightness(1.1) contrast(1.1)' : 'brightness(1.05) contrast(1.05)'
                                 }}
                               />
                             ) : (
                               <span className={`font-black ${alignText} text-sm sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl tracking-[0.1em] ${isSelected ? 'text-[#B82535]' : 'text-[#1B031F]/80'}`}>
                                 {sport.title}
                               </span>
                             )}
                           </motion.div>
                        </motion.div>
                     );
                   })}
                 </div>

                 {/* FLOATING CUSTOM INPUT ROW (4TH ROW) */}
                 <motion.div 
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                   className="h-14 sm:h-16 md:h-20 w-full shrink-0 relative flex items-center border border-[#1B031F]/10 rounded-2xl z-10 bg-white/20 backdrop-blur-xl shadow-xl overflow-hidden"
                   onClick={(e) => {
                     e.stopPropagation();
                     setSelectedSubSport('other');
                   }}
                 >
                   {/* Cinematic Top Edge Glow for the input row */}
                   <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[1px] bg-gradient-to-r from-transparent via-[#B82535]/30 to-transparent" />
                   
                   <div className="absolute inset-0 px-6 md:px-12 w-full h-full flex items-center cursor-text">
                     <input 
                        type="text"
                        placeholder="OTHER OR YOUR SPORT..."
                        value={customSport}
                        onChange={(e) => {
                          setCustomSport(e.target.value);
                          if (e.target.value) {
                            setSelectedSubSport('other');
                          }
                        }}
                        onFocus={() => setSelectedSubSport('other')}
                        className={`
                          w-full h-full bg-transparent font-black text-center md:text-left text-base md:text-xl lg:text-2xl xl:text-3xl tracking-[0.1em] outline-none uppercase z-10 transition-colors duration-500
                          ${selectedSubSport === 'other' ? 'text-[#B82535] drop-shadow-[0_0_15px_rgba(184,37,53,0.4)] placeholder:text-[#B82535]/30' : 'text-[#1B031F]/70 placeholder:text-[#1B031F]/30'}
                        `}
                     />
                   </div>
                 </motion.div>
                 
               </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selected Overlay Outline (only when collapsed) */}
        <AnimatePresence>
          {selectedSport === 'conditioning' && !isConditioningExpanded && (
            <motion.div
              layoutId="selectedOutline"
              className="absolute inset-0 border-4 border-[#B82535] z-10 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
               <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(184,37,53,0.5)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* HYROX (Right Third) */}
      <motion.button
        initial={{ y: '100%', left: '66.666667%', width: '33.333333%' }}
        animate={{ 
          y: 0, 
          left: isConditioningExpanded ? '100%' : '66.666667%', 
          width: '33.333333%' 
        }}
        transition={{ 
          y: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 },
          left: syncTransition,
          width: syncTransition
        }}
        onClick={() => handleSelectSport('hyrox')}
        className={`absolute top-0 bottom-0 overflow-hidden group z-20`}
      >
        <div 
          className={`absolute inset-0 bg-cover bg-center transition-all duration-700
            ${selectedSport === 'hyrox' ? 'scale-105 grayscale-0' : 'grayscale-[40%] group-hover:grayscale-[20%] group-hover:scale-105'}`} 
          style={{ backgroundImage: `url(${hyroxImg})` }} 
        />
        <div className={`absolute inset-0 bg-black transition-opacity duration-500
          ${selectedSport === 'hyrox' ? 'opacity-0' : selectedSport ? 'opacity-60' : 'opacity-40 group-hover:opacity-20'}
        `} />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4">
           <h2 className={`text-white font-black text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl tracking-[0.1em] md:tracking-[0.15em] drop-shadow-[0_0_20px_rgba(0,0,0,0.9)] transition-all duration-500 text-center
             ${selectedSport === 'hyrox' ? 'scale-110 text-[#B82535]' : 'group-hover:scale-105 group-hover:text-[#B82535]'}
           `}>
             HYROX
           </h2>
        </div>

        {/* Selected Overlay Outline */}
        <AnimatePresence>
          {selectedSport === 'hyrox' && (
            <motion.div
              layoutId="selectedOutline"
              className="absolute inset-0 border-4 border-[#B82535] z-10 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
               <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(184,37,53,0.5)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* CONTINUE Button */}
      <AnimatePresence>
        {isContinueVisible && (
          <motion.div 
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
          >
            <motion.button
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              onClick={handleContinue}
              className="px-12 py-4 rounded-xl font-black text-lg tracking-widest text-white bg-[#B82535] border border-[#ff4d63] shadow-[0_0_20px_rgba(184,37,53,0.6)] hover:shadow-[0_0_40px_rgba(184,37,53,0.9)] hover:scale-105 transition-all duration-300"
            >
              CONTINUE
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
      
    </div>
  );
}