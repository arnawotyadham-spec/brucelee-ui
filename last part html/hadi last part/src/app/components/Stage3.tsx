import { useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Check, Info } from 'lucide-react';

interface Stage3Props {
  userType: 'athlete' | 'non-athlete' | null;
  onComplete: (data: any) => void;
  onBack: () => void;
}

const parqQuestions = [
  { id: 'q1', text: 'Has your doctor ever said that you have a heart condition OR high blood pressure?' },
  { id: 'q2', text: 'Do you feel pain in your chest at rest, during your daily activities of living, OR when you do physical activity?' },
  { id: 'q3', text: 'Do you lose balance because of dizziness OR have you lost consciousness in the last 12 months?' },
  { id: 'q4', text: 'Have you ever been diagnosed with another chronic medical condition (other than heart disease or high blood pressure)?' },
  { id: 'q5', text: 'Are you currently taking prescribed medications for a chronic medical condition?' },
  { id: 'q6', text: 'Do you currently have a bone, joint, or soft tissue problem that could be made worse by becoming more physically active?' },
  { id: 'q7', text: 'Has your doctor ever said that you should only do medically supervised physical activity?' },
];

export function Stage3({ userType, onComplete, onBack }: Stage3Props) {
  // Physical Metrics State
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  // Part A State
  const [parqAnswers, setParqAnswers] = useState<Record<string, boolean | null>>({});

  // Part B State (Athlete)
  const [athVolume, setAthVolume] = useState('');
  const [athInjuries, setAthInjuries] = useState<string[]>([]);
  const [athBottleneck, setAthBottleneck] = useState('');
  const [athRecovery, setAthRecovery] = useState<string[]>([]);
  const [athNutrition, setAthNutrition] = useState('');
  const [athEvent, setAthEvent] = useState('');
  const [athNotes, setAthNotes] = useState('');

  // Part B State (Non-Athlete)
  const [naActivity, setNaActivity] = useState('');
  const [naPosture, setNaPosture] = useState<string[]>([]);
  const [naRoadblock, setNaRoadblock] = useState('');
  const [naEnergy, setNaEnergy] = useState('');
  const [naDiet, setNaDiet] = useState<string[]>([]);
  const [naTime, setNaTime] = useState('');
  const [naNotes, setNaNotes] = useState('');

  const toggleArrayItem = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string, exclusiveNone?: string) => {
    setter(prev => {
      if (exclusiveNone && item === exclusiveNone) return [item];
      const withoutNone = prev.filter(i => i !== exclusiveNone);
      if (withoutNone.includes(item)) return withoutNone.filter(i => i !== item);
      return [...withoutNone, item];
    });
  };

  const isMetricsComplete = !!(age && gender && height && weight);
  const isParqComplete = parqQuestions.every(q => parqAnswers[q.id] !== undefined && parqAnswers[q.id] !== null);
  
  let isPartBComplete = false;
  if (userType === 'athlete') {
    isPartBComplete = !!(athVolume && athInjuries.length > 0 && athBottleneck && athRecovery.length > 0 && athNutrition);
  } else {
    isPartBComplete = !!(naActivity && naPosture.length > 0 && naRoadblock && naEnergy && naDiet.length > 0 && naTime);
  }

  const isFormValid = isMetricsComplete && isParqComplete && isPartBComplete;

  const handleSubmit = () => {
    onComplete({
      metrics: { age, gender, height, weight },
      parq: parqAnswers,
      track: userType,
      data: userType === 'athlete' 
        ? { volume: athVolume, injuries: athInjuries, bottleneck: athBottleneck, recovery: athRecovery, nutrition: athNutrition, nextEvent: athEvent, notes: athNotes }
        : { activity: naActivity, posture: naPosture, roadblock: naRoadblock, energy: naEnergy, diet: naDiet, time: naTime, notes: naNotes }
    });
  };

  const RadioGroup = ({ value, setter, options }: { value: string, setter: (val: string) => void, options: string[] }) => (
    <div className="flex flex-col gap-3 mt-4">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => setter(opt)}
          className={`text-left p-4 rounded-xl border-2 transition-all duration-300 ${
            value === opt ? 'border-[#B82535] bg-[#B82535] text-white shadow-[0_0_15px_rgba(184,37,53,0.4)]' : 'border-[#B82535]/30 bg-white/50 text-black hover:border-[#B82535]/60 hover:bg-white/80'
          }`}
        >
          <span className="font-bold">{opt}</span>
        </button>
      ))}
    </div>
  );

  const CheckboxGroup = ({ selected, setter, options, exclusiveNone }: { selected: string[], setter: any, options: string[], exclusiveNone?: string }) => (
    <div className="flex flex-col gap-3 mt-4">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => toggleArrayItem(setter, opt, exclusiveNone)}
          className={`flex items-center gap-3 text-left p-4 rounded-xl border-2 transition-all duration-300 ${
            selected.includes(opt) ? 'border-[#B82535] bg-[#B82535] text-white shadow-[0_0_15px_rgba(184,37,53,0.4)]' : 'border-[#B82535]/30 bg-white/50 text-black hover:border-[#B82535]/60 hover:bg-white/80'
          }`}
        >
          <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${selected.includes(opt) ? 'bg-white border-white' : 'border-2 border-gray-400 bg-transparent'}`}>
            {selected.includes(opt) && <Check size={14} className="text-[#B82535] font-black" />}
          </div>
          <span className="font-bold">{opt}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col items-center px-4 sm:px-8 pt-32 pb-24 overflow-y-auto">
      
      <div className="w-full max-w-3xl space-y-12">
        
        {/* PHYSICAL METRICS */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-[#D4B07A] border-4 border-[#B82535] rounded-3xl p-6 md:p-8 shadow-2xl"
        >
          <div className="mb-8 text-center">
            <h3 className="text-2xl md:text-3xl font-black text-[#B82535] uppercase tracking-wider mb-2">
              Physical Baseline
            </h3>
            <p className="text-black font-bold text-lg">
              Let's establish your core metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col space-y-2">
              <label className="text-gray-800 font-black text-sm uppercase tracking-wide">Age</label>
              <input 
                type="number" 
                placeholder="e.g. 25"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors placeholder:text-gray-400"
              />
            </div>
            <div className="flex flex-col space-y-2">
              <label className="text-gray-800 font-black text-sm uppercase tracking-wide">Gender</label>
              <select 
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors appearance-none cursor-pointer"
              >
                <option value="" disabled>Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="flex flex-col space-y-2">
              <label className="text-gray-800 font-black text-sm uppercase tracking-wide">Height (cm)</label>
              <input 
                type="number" 
                placeholder="e.g. 180"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors placeholder:text-gray-400"
              />
            </div>
            <div className="flex flex-col space-y-2">
              <label className="text-gray-800 font-black text-sm uppercase tracking-wide">Weight (kg)</label>
              <input 
                type="number" 
                placeholder="e.g. 80"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors placeholder:text-gray-400"
              />
            </div>
          </div>
        </motion.div>

        {/* PART A: UNIVERSAL BASELINE */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-[#D4B07A] border-4 border-[#B82535] rounded-3xl p-6 md:p-8 shadow-[0_0_40px_rgba(184,37,53,0.3)] relative overflow-hidden"
        >
          
          <div className="mb-10 text-center">
            <h3 className="text-2xl md:text-3xl font-black text-[#B82535] uppercase tracking-wider mb-4 leading-tight">
              Brucelee will use this information for assessment and personalization purposes
            </h3>
            <p className="text-black font-bold text-lg">
              Please answer YES or NO to the following 7 questions.
            </p>
          </div>

          <div className="space-y-4 relative z-10">
            {parqQuestions.map((q, idx) => (
              <div key={q.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white/50 rounded-xl border-2 border-[#B82535]/30 hover:border-[#B82535]/60 transition-colors">
                <span className="text-black font-bold md:w-3/4">{idx + 1}. {q.text}</span>
                <div className="flex gap-3 md:w-1/4 justify-end">
                  <button 
                    onClick={() => setParqAnswers(p => ({ ...p, [q.id]: true }))}
                    className={`px-6 py-2 rounded-lg font-black transition-all border-2 ${parqAnswers[q.id] === true ? 'bg-[#B82535] text-white border-[#B82535] shadow-lg scale-105' : 'bg-transparent text-[#B82535] border-[#B82535] hover:bg-[#B82535]/10'}`}
                  >
                    YES
                  </button>
                  <button 
                    onClick={() => setParqAnswers(p => ({ ...p, [q.id]: false }))}
                    className={`px-6 py-2 rounded-lg font-black transition-all border-2 ${parqAnswers[q.id] === false ? 'bg-black text-[#D4B07A] border-black shadow-lg scale-105' : 'bg-transparent text-black border-black hover:bg-black/10'}`}
                  >
                    NO
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* PART B: ATHLETE TRACK */}
        {userType === 'athlete' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-12"
          >
            <div className="text-center">
              <h2 className="text-[#B82535] text-3xl md:text-4xl font-black uppercase tracking-wider drop-shadow-[0_0_15px_rgba(184,37,53,0.5)]">
                The Athlete
              </h2>
              <p className="text-gray-300 mt-2 font-bold">Let's dial in your load management and peak performance strategy.</p>
            </div>

            <div className="space-y-8">
              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">1. Current Weekly Training Volume</h4>
                <RadioGroup 
                  value={athVolume} setter={setAthVolume} 
                  options={['Less than 5 hours', '5 – 10 hours', '10 – 15 hours', '15+ hours']} 
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">2. Sport-Specific Injuries / Niggles</h4>
                <p className="text-gray-800 font-bold text-sm">Select all that apply</p>
                <CheckboxGroup 
                  selected={athInjuries} setter={setAthInjuries} exclusiveNone="None of the above"
                  options={['Lower back (herniated disc, chronic tightness)', 'Knee (patella tendinitis, meniscus)', 'Shoulder (rotator cuff, impingement)', 'Ankle / Achilles', "Wrist / elbow (golfer's/tennis elbow)", 'None of the above']}
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">3. Performance Bottleneck</h4>
                <p className="text-gray-800 font-bold text-sm">What physical trait is holding you back the most right now?</p>
                <RadioGroup 
                  value={athBottleneck} setter={setAthBottleneck} 
                  options={['Max Strength (Moving heavy weight)', 'Endurance/Engine (Gassing out too early)', 'Power/Explosiveness (Lack of speed)', 'Mobility/Flexibility (Restricted ranges of motion)']} 
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">4. Recovery Modalities Used</h4>
                <p className="text-gray-800 font-bold text-sm">Select all that apply</p>
                <CheckboxGroup 
                  selected={athRecovery} setter={setAthRecovery} exclusiveNone="I don't actively prioritize recovery"
                  options={['Active stretching / Yoga', 'Massage / Physio', 'Cold Plunge / Ice Baths', 'Sauna', "I don't actively prioritize recovery"]}
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">5. Competition Nutrition Strategy</h4>
                <RadioGroup 
                  value={athNutrition} setter={setAthNutrition} 
                  options={['I have a dialed-in strategy (Macros + Timed Fueling)', "I eat healthy but don't track specifically for events", 'I have no real structure / struggle with fueling']} 
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-4">6. Competition Timeline</h4>
                <label className="text-gray-800 font-bold text-sm block mb-2">Next Major Event or Competition</label>
                <input 
                  type="text" placeholder="e.g., Hyrox Dubai on Nov 15th, or MMA fight in 6 weeks…"
                  value={athEvent} onChange={(e) => setAthEvent(e.target.value)}
                  className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors placeholder:text-gray-400"
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-4 flex items-center gap-2"><Info size={24} className="text-[#B82535]"/> 7. Additional Notes</h4>
                <textarea 
                  placeholder="Any past surgeries, medications, or specific context Brucelee needs to know."
                  value={athNotes} onChange={(e) => setAthNotes(e.target.value)}
                  className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors min-h-[120px] resize-none placeholder:text-gray-400"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* PART B: NON-ATHLETE TRACK */}
        {userType === 'non-athlete' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-12"
          >
            <div className="text-center">
              <h2 className="text-[#D4B07A] text-3xl md:text-4xl font-black uppercase tracking-wider drop-shadow-[0_0_15px_rgba(212,176,122,0.5)]">
                Lifestyle & Performance
              </h2>
              <p className="text-gray-300 mt-2 font-bold">Let's identify the friction points in your daily routine.</p>
            </div>

            <div className="space-y-8">
              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">1. Occupational Demand / Daily Activity</h4>
                <RadioGroup 
                  value={naActivity} setter={setNaActivity} 
                  options={['Highly Sedentary (Desk job, driving all day)', 'Lightly Active (On feet occasionally, retail, teaching)', 'Highly Active (Manual labor, construction, always moving)']} 
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">2. Daily Postural Issues</h4>
                <p className="text-gray-800 font-bold text-sm">Do you experience daily stiffness from your lifestyle? Select all that apply</p>
                <CheckboxGroup 
                  selected={naPosture} setter={setNaPosture} exclusiveNone="No daily stiffness"
                  options={['Lower back tightness/pain', 'Neck and shoulder tension', 'Tight hips / Hip flexor pain', 'Knee pain going up/down stairs', 'No daily stiffness']}
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">3. Biggest Behavioral Roadblock</h4>
                <p className="text-gray-800 font-bold text-sm">What has stopped you from reaching your goals in the past?</p>
                <RadioGroup 
                  value={naRoadblock} setter={setNaRoadblock} 
                  options={['Time & Schedule Management', 'Motivation & Consistency', 'Lack of Knowledge (Not knowing what to do)', 'Injuries setting me back', 'Nutrition (Diet ruins my progress)']} 
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">4. Daily Energy Levels</h4>
                <p className="text-gray-800 font-bold text-sm">How do you feel during a normal day?</p>
                <RadioGroup 
                  value={naEnergy} setter={setNaEnergy} 
                  options={['High energy, rarely tired', 'Stable, but generally low energy', 'Frequent afternoon crashes', 'Constantly exhausted, rely heavily on caffeine']} 
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">5. Dietary Friction</h4>
                <p className="text-gray-800 font-bold text-sm">What is your biggest struggle with food? Select all that apply</p>
                <CheckboxGroup 
                  selected={naDiet} setter={setNaDiet} exclusiveNone="I have my diet under control"
                  options={['Late night snacking', 'Portion control (eating too much at once)', 'Emotional / Stress eating', 'Skipping meals and starving later', 'Eating out / Ordering takeout too often', 'I have my diet under control']}
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-1">6. Weekly Time Commitment</h4>
                <p className="text-gray-800 font-bold text-sm">Realistically, how many days a week can you commit to training?</p>
                <RadioGroup 
                  value={naTime} setter={setNaTime} 
                  options={['2 Days', '3 Days', '4 Days', '5+ Days']} 
                />
              </div>

              <div className="bg-[#D4B07A] rounded-3xl p-6 md:p-8 border-4 border-[#B82535] shadow-2xl">
                <h4 className="text-black text-xl font-black mb-4 flex items-center gap-2"><Info size={24} className="text-[#B82535]"/> 7. Additional Notes</h4>
                <textarea 
                  placeholder="Any past surgeries, medications, or specific context Brucelee needs to know."
                  value={naNotes} onChange={(e) => setNaNotes(e.target.value)}
                  className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors min-h-[120px] resize-none placeholder:text-gray-400"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex flex-col sm:flex-row justify-between items-center mt-12 pt-8 border-t border-gray-800/50 gap-6"
        >
          <button
            onClick={onBack}
            className="px-8 py-3 rounded-xl font-bold text-gray-400 hover:text-white transition-colors"
          >
            BACK
          </button>
          
          <button
            onClick={handleSubmit}
            disabled={!isFormValid}
            className={`
              px-12 py-4 rounded-xl font-black text-xl tracking-widest transition-all duration-500 w-full sm:w-auto
              ${isFormValid 
                ? 'bg-[#B82535] text-white hover:bg-[#d62b3e] hover:scale-105 shadow-[0_0_20px_rgba(184,37,53,0.6)] hover:shadow-[0_0_40px_rgba(184,37,53,0.9)] cursor-pointer' 
                : 'bg-[#1A1817] text-gray-600 border border-gray-800 cursor-not-allowed opacity-50'
              }
            `}
          >
            COMPLETE PROFILE
          </button>
        </motion.div>
      </div>
    </div>
  );
}
