import { useState } from 'react';
import athleteImg from '../../imports/Man_doing_barbell_shoulder_press_202605081537.jpeg';
import couchImg from '../../imports/3D_figure_sitting_on_couch_202605081434.jpeg';

interface Stage1Props {
  onSelect: (choice: 'athlete' | 'non-athlete') => void;
  isExiting: boolean;
  selectedChoice?: 'athlete' | 'non-athlete' | null;
}

export function Stage1({ onSelect, isExiting, selectedChoice }: Stage1Props) {
  const [hoveredSide, setHoveredSide] = useState<'athlete' | 'non-athlete' | null>(null);

  return (
    <div className="relative w-full h-full pointer-events-auto overflow-hidden bg-[#0E0D0C]">
      {/* Left Half - ATHLETE */}
      <button
        className="split-half absolute inset-0 cursor-pointer overflow-hidden w-full h-full border-none p-0 bg-transparent text-left"
        style={{ 
          clipPath: isExiting && selectedChoice === 'athlete'
            ? 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' 
            : 'polygon(0 0, calc(50% + 13.4vh) 0, calc(50% - 13.4vh) 100%, 0 100%)',
          transform: isExiting && selectedChoice === 'non-athlete' ? 'translateX(-100vw)' : 'translateX(0)'
        }}
        onClick={() => onSelect('athlete')}
        onMouseEnter={() => setHoveredSide('athlete')}
        onMouseLeave={() => setHoveredSide(null)}
        data-hovered={hoveredSide === 'athlete' ? 'true' : 'false'}
        data-exiting={isExiting && selectedChoice === 'athlete' ? 'true' : 'false'}
      >
        <div className="split-half__bg" style={{ backgroundImage: `url(${athleteImg})`, backgroundPosition: '25% center' }} />
        <div className="split-half__overlay" />
        <div className="absolute inset-y-0 left-0 w-1/2 flex items-center justify-center pointer-events-none">
          <h2 className="split-half__text">ATHLETE</h2>
        </div>
      </button>

      {/* Diagonal Slash */}
      <div 
        className="diagonal-slash"
        style={{ 
          left: isExiting && selectedChoice === 'athlete' ? '150%' :
                isExiting && selectedChoice === 'non-athlete' ? '-50%' : '50%',
          transform: 'translateX(-50%) rotate(15deg)',
          transition: 'left 0.8s cubic-bezier(0.45, 0.05, 0.55, 0.95)'
        }}
      >
        <div className="diagonal-slash__line">
          <div className="slash-sweep" />
        </div>
        <div className="diagonal-slash__particles">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="particle" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </div>
      </div>

      {/* Right Half - NON-ATHLETE */}
      <button
        className="split-half absolute inset-0 cursor-pointer overflow-hidden w-full h-full border-none p-0 bg-transparent text-left"
        style={{ 
          clipPath: isExiting && selectedChoice === 'non-athlete'
            ? 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' 
            : 'polygon(calc(50% + 13.4vh) 0, 100% 0, 100% 100%, calc(50% - 13.4vh) 100%)',
          transform: isExiting && selectedChoice === 'athlete' ? 'translateX(100vw)' : 'translateX(0)'
        }}
        onClick={() => onSelect('non-athlete')}
        onMouseEnter={() => setHoveredSide('non-athlete')}
        onMouseLeave={() => setHoveredSide(null)}
        data-hovered={hoveredSide === 'non-athlete' ? 'true' : 'false'}
        data-exiting={isExiting && selectedChoice === 'non-athlete' ? 'true' : 'false'}
      >
        <div className="split-half__bg" style={{ backgroundImage: `url(${couchImg})` }} />
        <div className="split-half__overlay" />
        <div className="absolute inset-y-0 right-0 w-1/2 flex items-center justify-center pointer-events-none">
          <h2 className="split-half__text">NON-ATHLETE</h2>
        </div>
      </button>
    </div>
  );
}