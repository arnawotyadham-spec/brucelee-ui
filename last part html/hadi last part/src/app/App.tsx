import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import logoSvgStr from '../imports/Untitled_design__1___1_.svg?raw';
import { Stage1 } from './components/Stage1';
import { Stage2 } from './components/Stage2';
import { AthleteStage2 } from './components/AthleteStage2';
import { Stage3 } from './components/Stage3';
import { Stage4 } from './components/Stage4';
import { Stage5 } from './components/Stage5';

export default function App() {
  const [stage, setStage] = useState<number>(1);
  const [userType, setUserType] = useState<'athlete' | 'non-athlete' | null>(null);
  const [athleteGoals, setAthleteGoals] = useState<{ category: string, specificSport: string } | null>(null);
  const [onboardingData, setOnboardingData] = useState<any>({});

  const handleChoice = (choice: 'athlete' | 'non-athlete') => {
    setUserType(choice);
    setOnboardingData((prev: any) => ({ ...prev, userType: choice }));
    setStage(2);
  };

  const handleStage2Complete = (data?: any) => {
    if (data && data.category) {
      setAthleteGoals(data);
      setOnboardingData((prev: any) => ({ ...prev, athleteGoals: data }));
    }
    setStage(3);
  };

  const handleStage3Complete = (data: any) => {
    setOnboardingData((prev: any) => ({ ...prev, healthData: data }));
    if (userType === 'athlete') {
      setStage(4);
    } else {
      setStage(5);
    }
  };

  const handleStage4Complete = (data: any) => {
    setOnboardingData((prev: any) => ({ ...prev, stage4Data: data }));
    setStage(5);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0E0D0C]">
      {/* Floating Nav - Static across all stages */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 pointer-events-none">
        <div 
          dangerouslySetInnerHTML={{ __html: logoSvgStr }} 
          className="h-24 [&>svg]:h-full [&>svg]:w-auto -translate-x-[30px] -translate-y-[30px] pointer-events-auto"
        />
        <div className="flex gap-4 text-[#B82535] text-sm font-bold tracking-wide -translate-y-[40px] translate-x-[15px] pointer-events-auto">
          <button className="px-3 py-1 border border-[#B82535] rounded-lg hover:bg-[#B82535]/10 hover:brightness-150 transition-all drop-shadow-[0_0_8px_rgba(184,37,53,0.5)] cursor-pointer">About</button>
          <button className="px-3 py-1 border border-[#B82535] rounded-lg hover:bg-[#B82535]/10 hover:brightness-150 transition-all drop-shadow-[0_0_8px_rgba(184,37,53,0.5)] cursor-pointer">FAQ</button>
          <button className="px-3 py-1 border border-[#B82535] rounded-lg hover:bg-[#B82535]/10 hover:brightness-150 transition-all drop-shadow-[0_0_8px_rgba(184,37,53,0.5)] cursor-pointer">Contact</button>
        </div>
      </nav>

      {/* Main Content Stages */}
      
      {/* Stage 1 (Background Layer) */}
      <div className={`absolute inset-0 z-0 ${stage > 1 ? 'pointer-events-none' : 'pointer-events-auto'}`}>
        <Stage1 onSelect={handleChoice} isExiting={stage > 1} selectedChoice={userType} />
      </div>

      {/* Stage 2 and 3 (Foreground Layer) */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <AnimatePresence mode="wait">
          {stage === 2 && userType === 'athlete' && (
            <motion.div 
              key="athlete2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="w-full h-full pointer-events-auto"
            >
              <AthleteStage2 onComplete={handleStage2Complete} />
            </motion.div>
          )}
          
          {stage === 2 && userType === 'non-athlete' && (
            <motion.div 
              key="stage2"
              className="w-full h-full pointer-events-auto"
              initial={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(10px)', scale: 1.05 }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.45, 0.05, 0.55, 0.95] }}
            >
              <Stage2 userType={userType} onComplete={handleStage2Complete} />
            </motion.div>
          )}
          
          {stage === 3 && (
            <motion.div 
              key="stage3"
              className="w-full h-full pointer-events-auto"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.45, 0.05, 0.55, 0.95] }}
            >
              <Stage3 
                userType={userType}
                onComplete={handleStage3Complete} 
                onBack={() => setStage(2)} 
              />
            </motion.div>
          )}

          {stage === 4 && userType === 'athlete' && athleteGoals && (
            <motion.div 
              key="stage4"
              className="w-full h-full pointer-events-auto"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.45, 0.05, 0.55, 0.95] }}
            >
              <Stage4 
                athleteGoals={athleteGoals}
                onComplete={handleStage4Complete} 
                onBack={() => setStage(3)} 
              />
            </motion.div>
          )}

          {stage === 5 && (
            <motion.div 
              key="stage5"
              className="w-full h-full pointer-events-auto"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.45, 0.05, 0.55, 0.95] }}
            >
              <Stage5 
                onboardingData={onboardingData}
                onComplete={() => alert('Profile successfully locked in and saved to Supabase!')} 
                onBack={() => setStage(userType === 'athlete' ? 4 : 3)} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Global & Stage 1 Styles */}
      <style>{`
        @keyframes pulseGlow {
          0%, 100% {
            filter: drop-shadow(0 0 8px rgba(184, 37, 53, 0.8));
            opacity: 1;
          }
          50% {
            filter: drop-shadow(0 0 16px rgba(184, 37, 53, 1));
            opacity: 0.9;
          }
        }

        @keyframes particleRise {
          0% {
            transform: translateY(0) translateX(0) scale(1);
            opacity: 0.8;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translateY(-400px) translateX(var(--drift-x, 0)) scale(0);
            opacity: 0;
          }
        }

        .split-half {
          transition: all 0.6s cubic-bezier(0.45, 0.05, 0.55, 0.95);
          will-change: transform;
        }

        .split-half__bg {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
          transition: all 0.6s cubic-bezier(0.45, 0.05, 0.55, 0.95);
          will-change: transform;
        }

        .split-half__overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to right, rgba(0,0,0,0.3), rgba(0,0,0,0.5));
          transition: opacity 0.6s cubic-bezier(0.45, 0.05, 0.55, 0.95);
        }

        .split-half__text {
          position: relative;
          z-index: 10;
          color: #FFFFFF;
          font-size: 3rem;
          font-weight: 900;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          white-space: nowrap;
          text-shadow: 0 4px 20px rgba(0, 0, 0, 0.8);
          transition: all 0.4s cubic-bezier(0.45, 0.05, 0.55, 0.95);
          pointer-events: none;
        }

        @media (min-width: 1024px) {
          .split-half__text {
            font-size: 4rem;
          }
        }

        .split-half[data-hovered="true"] .split-half__bg {
          transform: scale(1.05);
          filter: brightness(1.2);
        }

        .split-half[data-hovered="true"] .split-half__overlay {
          opacity: 0.3;
        }

        .split-half[data-hovered="true"] .split-half__text {
          transform: scale(1.1);
          color: #B82535;
        }

        .split-half[data-hovered="false"] .split-half__bg {
          filter: brightness(0.6);
        }

        .split-half[data-hovered="false"] .split-half__overlay {
          opacity: 0.8;
        }

        .split-half[data-exiting="true"] .split-half__bg {
          filter: brightness(0.15) grayscale(0.8) !important;
          transform: scale(1.05) !important;
        }

        .split-half[data-exiting="true"] .split-half__overlay {
          opacity: 0 !important;
        }

        .split-half[data-exiting="true"] .split-half__text {
          opacity: 0 !important;
        }

        .diagonal-slash {
          position: absolute;
          top: -10%;
          bottom: -10%;
          width: 6px;
          z-index: 20;
          pointer-events: none;
        }

        .diagonal-slash__line {
          position: absolute;
          inset: 0;
          background: #B82535;
          box-shadow:
            0 0 15px rgba(184, 37, 53, 0.9),
            0 0 30px rgba(184, 37, 53, 0.8),
            0 0 50px rgba(184, 37, 53, 0.6),
            inset 0 0 6px rgba(233, 66, 84, 0.8);
          animation: pulseGlow 2s ease-in-out infinite;
          overflow: hidden;
          border-radius: 4px;
        }

        .slash-sweep {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 15%;
          background: linear-gradient(to bottom, transparent, #E94254, #B82535, transparent);
          filter: drop-shadow(0 0 15px #B82535);
          animation: slashSweep 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        @keyframes slashSweep {
          0% {
            transform: translateY(-100%);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          50% {
            transform: translateY(350%);
            opacity: 1;
          }
          90% {
            opacity: 0;
          }
          100% {
            transform: translateY(700%);
            opacity: 0;
          }
        }

        .diagonal-slash__particles {
          position: absolute;
          inset: 0;
        }

        .particle {
          position: absolute;
          width: 6px;
          height: 6px;
          background: radial-gradient(circle, #E94254 0%, #B82535 50%, transparent 80%);
          box-shadow: 0 0 10px #B82535;
          border-radius: 50%;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          animation: particleRise 3s ease-out infinite;
          --drift-x: calc((var(--random, 0) - 0.5) * 80px);
        }

        .particle:nth-child(1) { --random: 0.2; }
        .particle:nth-child(2) { --random: 0.8; }
        .particle:nth-child(3) { --random: 0.4; }
        .particle:nth-child(4) { --random: 0.6; }
        .particle:nth-child(5) { --random: 0.1; }
        .particle:nth-child(6) { --random: 0.9; }
        .particle:nth-child(7) { --random: 0.3; }
        .particle:nth-child(8) { --random: 0.7; }
        .particle:nth-child(9) { --random: 0.5; }
        .particle:nth-child(10) { --random: 0.85; }
        .particle:nth-child(11) { --random: 0.15; }
        .particle:nth-child(12) { --random: 0.65; }

        @media (prefers-reduced-motion: reduce) {
          .split-half,
          .split-half__bg,
          .split-half__overlay,
          .split-half__text {
            transition: none;
          }
          .diagonal-slash__line {
            animation: none;
          }
          .particle {
            animation: none;
            opacity: 0.3;
          }
        }
      `}</style>
    </div>
  );
}