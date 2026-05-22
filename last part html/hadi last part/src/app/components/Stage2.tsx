import { useState } from 'react';
import { motion } from 'motion/react';
import React from 'react';
import { Flame, Activity } from 'lucide-react';
import crossfitImg from '../../imports/IMG_1819__1_.JPG';
import hyroxImg from '../../imports/IMG_2612.JPG';
import muscleImg from '../../imports/Man_doing_barbell_shoulder_press_202605081537.jpeg';

interface Stage2Props {
  userType: 'athlete' | 'non-athlete' | null;
  onComplete: () => void;
}

const goalsData = {
  'athlete': [
    { id: 'power', label: 'Explosive Power', description: 'Increase vertical, speed, and overall power output.' },
    { id: 'hypertrophy', label: 'Advanced Hypertrophy', description: 'Build functional muscle mass safely.' },
    { id: 'prep', label: 'Competition Prep', description: 'Peak conditioning for your upcoming season.' },
    { id: 'rehab', label: 'Injury Prevention', description: 'Bulletproof your joints and correct imbalances.' },
  ],
  'non-athlete': [
    { id: 'fat-burning', label: 'Fat Burning', description: 'Shed body fat and lean out effectively.', type: 'icon', icon: Flame, color: 'text-orange-500' },
    { id: 'muscle-gaining', label: 'Muscle Gaining', description: 'Gain strength and build a sculpted physique.', type: 'image', image: muscleImg },
    { id: 'functional-training', label: 'Functional Training', description: 'Improve movement, stability, and daily performance.', type: 'icon', icon: Activity, color: 'text-blue-400' },
    { id: 'crossfit', label: 'Crossfit', description: 'High-intensity functional movements for elite fitness.', type: 'image', image: crossfitImg },
    { id: 'hyrox', label: 'Hyrox', description: 'The world series of fitness racing.', type: 'image', image: hyroxImg },
  ]
};

const getCardPosition = (id: string) => {
  switch (id) {
    case 'fat-burning': return 'top-[3%] md:top-[4%] left-[4%] md:left-[12%]';
    case 'muscle-gaining': return 'top-[3%] md:top-[4%] right-[4%] md:right-[12%]';
    case 'functional-training': return 'top-[52%] left-[2%] md:left-[4%]';
    case 'crossfit': return 'top-[52%] right-[2%] md:right-[4%]';
    case 'hyrox': return 'bottom-2 md:bottom-4 left-1/2 -translate-x-1/2';
    default: return 'relative';
  }
};

export function Stage2({ userType, onComplete }: Stage2Props) {
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  
  const goals = userType ? goalsData[userType] : goalsData['non-athlete'];

  const toggleGoal = (id: string) => {
    setSelectedGoals(prev => 
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-transparent">
      
      {/* Central Title Area */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-full max-w-2xl px-4 z-20 pointer-events-none"
      >
        <h2 className="text-[#B82535] text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-wider mb-4 drop-shadow-[0_0_20px_rgba(0,0,0,0.8)]">
          Select Your Primary Goals
        </h2>
        <p className="text-[#D4B07A] text-lg md:text-xl max-w-xl mx-auto drop-shadow-[0_0_10px_rgba(0,0,0,0.8)] font-medium">
          We'll tailor your Mo BruceLee program based on what you want to achieve. Select all that apply.
        </p>
      </motion.div>

      {/* Scattered Cards */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1 } }
          }}
          className="w-full h-full relative"
        >
          {goals.map((goal) => {
            const isSelected = selectedGoals.includes(goal.id);
            const positionClass = getCardPosition(goal.id);
            return (
              <motion.button
                key={goal.id}
                variants={{
                  hidden: { opacity: 0, scale: 0.8 },
                  visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
                }}
                onClick={() => toggleGoal(goal.id)}
                className={`
                  absolute ${positionClass} pointer-events-auto
                  w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64
                  rounded-2xl text-left transition-all duration-300 group
                  border-2 ${isSelected ? 'border-[#B82535]' : 'border-[#D4B07A]'}
                  bg-[#1A1817] overflow-hidden shadow-2xl
                  hover:z-30
                `}
                style={{
                  boxShadow: isSelected ? '0 0 30px rgba(184, 37, 53, 0.5), inset 0 0 15px rgba(184, 37, 53, 0.3)' : '0 10px 30px rgba(0,0,0,0.5)',
                  transform: 'translateZ(0)' // Force GPU acceleration
                }}
              >
                {/* Cinematic Background Layer */}
                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                  {(goal as any).type === 'image' && (goal as any).image && (
                    <div 
                      className={`absolute inset-0 bg-cover bg-center transition-all duration-700
                        ${isSelected ? 'scale-110 opacity-100 grayscale-0' : 'scale-100 opacity-80 grayscale-[20%] group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0'}
                      `}
                      style={{ backgroundImage: `url(${(goal as any).image})` }}
                    />
                  )}
                  {(goal as any).type === 'icon' && (goal as any).icon && (
                    <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${isSelected ? 'opacity-80 scale-110' : 'opacity-40 scale-100 group-hover:opacity-100 group-hover:scale-110'}`}>
                      <motion.div
                        animate={{ y: [-8, 8, -8] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      >
                        {React.createElement((goal as any).icon, { 
                          className: `w-20 h-20 md:w-28 md:h-28 ${(goal as any).color} drop-shadow-[0_0_15px_currentColor]` 
                        })}
                      </motion.div>
                    </div>
                  )}
                  
                  {/* Bottom Gradient for Text Legibility - Much lighter now to let image pop */}
                  <div className={`absolute inset-0 bg-gradient-to-t from-[#0E0D0C] via-[#0E0D0C]/40 to-transparent transition-opacity duration-300 ${isSelected ? 'opacity-80' : 'opacity-90 group-hover:opacity-70'}`} />
                  
                  {/* Active Background Glow */}
                  <div 
                    className={`absolute inset-0 bg-gradient-to-br from-[#B82535]/30 to-transparent transition-opacity duration-300 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`}
                  />
                </div>
                
                <div className="absolute inset-0 flex flex-col justify-end p-4 z-10 pointer-events-none">
                  <h3 className={`text-xl sm:text-2xl font-black uppercase tracking-wide leading-tight mb-1 transition-colors duration-300 drop-shadow-lg ${isSelected ? 'text-[#B82535]' : 'text-white group-hover:text-gray-200'}`}>
                    {goal.label}
                  </h3>
                  <p className="text-gray-300 text-xs sm:text-sm leading-snug drop-shadow-md line-clamp-2">
                    {goal.description}
                  </p>
                </div>

                {/* Selection Indicator */}
                <div className={`
                  absolute top-4 right-4 w-6 h-6 rounded-full border-2 transition-all duration-300 flex items-center justify-center z-20
                  ${isSelected ? 'border-[#B82535] bg-[#B82535] shadow-[0_0_10px_rgba(184,37,53,0.8)]' : 'border-white/30 bg-black/20 backdrop-blur-sm'}
                `}>
                  <svg 
                    className={`w-3.5 h-3.5 text-white transition-transform duration-300 ${isSelected ? 'scale-100' : 'scale-0'}`} 
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: selectedGoals.length > 0 ? 1 : 0, y: selectedGoals.length > 0 ? 0 : 20 }}
        transition={{ duration: 0.4 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 pointer-events-auto"
      >
        <button
          onClick={onComplete}
          disabled={selectedGoals.length === 0}
          className={`
            px-12 py-4 rounded-xl font-black text-xl tracking-widest transition-all duration-500
            ${selectedGoals.length > 0 
              ? 'bg-[#B82535] text-white cursor-pointer hover:bg-[#d62b3e] hover:scale-105 shadow-[0_0_20px_rgba(184,37,53,0.6)] hover:shadow-[0_0_40px_rgba(184,37,53,0.9)]' 
              : 'bg-[#1A1817] text-gray-600 border border-gray-800 cursor-not-allowed hidden'
            }
          `}
          style={{ willChange: 'transform, opacity, box-shadow' }}
        >
          CONTINUE
        </button>
      </motion.div>
    </div>
  );
}