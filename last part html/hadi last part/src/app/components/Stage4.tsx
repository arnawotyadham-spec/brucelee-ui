import { useState } from 'react';
import { motion } from 'motion/react';
import { UploadCloud, PlayCircle, AlertCircle } from 'lucide-react';

interface Stage4Props {
  athleteGoals: { category: string, specificSport: string };
  onComplete: (data: any) => void;
  onBack: () => void;
}

const formatTestName = (name: string) => {
  return name.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const sportsConditioningTests = [
  {"idx":0,"test_name":"beep_run","expected_metric":"Level reached and number of shuttles completed in the beep run"},
  {"idx":1,"test_name":"sprint_20m","expected_metric":"Time in seconds"},
  {"idx":2,"test_name":"agility_5_10_5","expected_metric":"Total time in seconds to complete the 5m–10m–5m shuttle"},
  {"idx":3,"test_name":"push_ups_1m","expected_metric":"Total repetitions completed in 1 minute"},
  {"idx":4,"test_name":"pull_ups_1m","expected_metric":"Total repetitions completed in 1 minute"},
  {"idx":5,"test_name":"squats_1m","expected_metric":"Total repetitions completed in 1 minute"},
  {"idx":6,"test_name":"sit_ups_1m","expected_metric":"Total repetitions completed in 1 minute"},
  {"idx":7,"test_name":"med_ball_throw","expected_metric":"Distance thrown in centimetres"},
  {"idx":8,"test_name":"vertical_jump","expected_metric":"Maximum jump height in centimetres"},
  {"idx":9,"test_name":"broad_jump","expected_metric":"Distance jumped in centimetres"},
  {"idx":10,"test_name":"single_leg_balance","expected_metric":"Duration held in seconds per leg"},
  {"idx":11,"test_name":"overhead_squat","expected_metric":"Pass or Fail"},
  {"idx":12,"test_name":"thomas_test","expected_metric":"Pass or Fail"}
];

const crossfitHyroxTests = [
  {"idx":3,"test_name":"push_ups_1m","expected_metric":"Total repetitions completed in 1 minute"},
  {"idx":4,"test_name":"pull_ups_1m","expected_metric":"Total repetitions completed in 1 minute"},
  {"idx":5,"test_name":"squats_1m","expected_metric":"Total repetitions completed in 1 minute"},
  {"idx":6,"test_name":"sit_ups_1m","expected_metric":"Total repetitions completed in 1 minute"},
  {"idx":7,"test_name":"med_ball_throw","expected_metric":"Distance thrown in centimetres"},
  {"idx":8,"test_name":"vertical_jump","expected_metric":"Maximum jump height in centimetres"},
  {"idx":9,"test_name":"broad_jump","expected_metric":"Distance jumped in centimetres"},
  {"idx":10,"test_name":"single_leg_balance","expected_metric":"Duration held in seconds per leg"},
  {"idx":11,"test_name":"overhead_squat","expected_metric":"Pass or Fail"},
  {"idx":12,"test_name":"thomas_test","expected_metric":"Pass or Fail"}
];

export function Stage4({ athleteGoals, onComplete, onBack }: Stage4Props) {
  const isCrossfitOrHyrox = athleteGoals.category === 'crossfit' || athleteGoals.category === 'hyrox';
  const testsToRender = isCrossfitOrHyrox ? crossfitHyroxTests : sportsConditioningTests;

  const [testResults, setTestResults] = useState<Record<string, string>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({});

  const handleResultChange = (testId: string, value: string) => {
    setTestResults(prev => ({ ...prev, [testId]: value }));
  };

  const handleFileChange = (testId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        alert("File size exceeds 50MB. Please compress your video or upload a smaller clip.");
        return;
      }
      setUploadedFiles(prev => ({ ...prev, [testId]: file }));
    }
  };

  const handleSubmit = () => {
    onComplete({ results: testResults, files: uploadedFiles });
  };

  // We consider the form valid if all inputs have SOME value. 
  // Depending on requirements, video upload might be mandatory or optional. Let's make metric input mandatory.
  const isFormValid = testsToRender.every(test => testResults[test.test_name] && testResults[test.test_name].trim() !== '');

  return (
    <div className="w-full h-full flex flex-col items-center px-4 sm:px-8 pt-32 pb-24 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 w-full max-w-4xl"
      >
        <h2 className="text-[#B82535] text-4xl md:text-5xl font-black uppercase tracking-wider mb-4 drop-shadow-[0_0_15px_rgba(184,37,53,0.5)]">
          Fitness Assessment
        </h2>
        <p className="text-[#D4B07A] text-lg max-w-2xl mx-auto font-medium">
          Based on your goal, you have {testsToRender.length} tests to complete. Watch the demonstration, perform the test, enter your result, and upload a video of your attempt.
        </p>
      </motion.div>

      <div className="w-full max-w-3xl space-y-12">
        {testsToRender.map((test, index) => (
          <motion.div 
            key={test.idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-[#1A1817]/90 backdrop-blur-md border border-gray-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="bg-black/60 px-6 py-4 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-2xl font-black text-white uppercase tracking-wider">
                {index + 1}. {formatTestName(test.test_name)}
              </h3>
            </div>

            <div className="p-6 md:p-8 space-y-8">
              
              {/* Video Player Placeholder */}
              <div className="relative w-full aspect-video bg-black rounded-2xl border border-gray-800 overflow-hidden group cursor-pointer">
                <img 
                  src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200&q=80" 
                  alt="Exercise Demo Placeholder" 
                  className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity duration-500"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <PlayCircle size={64} className="text-[#B82535] opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 drop-shadow-[0_0_15px_rgba(184,37,53,0.8)]" />
                </div>
                <div className="absolute bottom-4 left-4 bg-black/80 px-3 py-1 rounded border border-gray-700">
                  <span className="text-white text-sm font-bold">Mo Brucelee Demo</span>
                </div>
              </div>

              {/* Data Entry & Upload */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Metric Input */}
                <div className="flex flex-col space-y-3">
                  <label className="text-gray-400 font-bold text-sm uppercase tracking-wide">
                    Your Result
                  </label>
                  <input 
                    type="text" 
                    placeholder={test.expected_metric}
                    value={testResults[test.test_name] || ''}
                    onChange={(e) => handleResultChange(test.test_name, e.target.value)}
                    className="w-full bg-black/50 border border-gray-700 focus:border-[#D4B07A] rounded-xl px-5 py-4 text-white text-sm font-medium outline-none transition-colors"
                  />
                </div>

                {/* Video Upload */}
                <div className="flex flex-col space-y-3">
                  <label className="text-gray-400 font-bold text-sm uppercase tracking-wide flex items-center justify-between">
                    <span>Upload Attempt</span>
                    <span className="text-[#B82535] flex items-center gap-1 text-xs">
                      <AlertCircle size={12} /> Max 50MB
                    </span>
                  </label>
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="video/*"
                      onChange={(e) => handleFileChange(test.test_name, e)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className={`w-full border-2 border-dashed rounded-xl px-5 py-4 flex items-center justify-center gap-3 transition-colors ${
                      uploadedFiles[test.test_name] 
                        ? 'border-[#D4B07A] bg-[#D4B07A]/10 text-[#D4B07A]' 
                        : 'border-gray-700 bg-black/30 text-gray-400 hover:border-[#B82535] hover:text-[#B82535]'
                    }`}>
                      <UploadCloud size={24} />
                      <span className="text-sm font-bold truncate max-w-[200px]">
                        {uploadedFiles[test.test_name] ? uploadedFiles[test.test_name]?.name : 'Tap to select video'}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        ))}

        {/* Actions */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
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
            COMPLETE ASSESSMENT
          </button>
        </motion.div>
      </div>
    </div>
  );
}
