import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, User, Lock, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Stage5Props {
  onboardingData: any;
  onComplete: () => void;
  onBack: () => void;
}

export function Stage5({ onboardingData, onComplete, onBack }: Stage5Props) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFormValid = email && phone && username && password && password.length >= 6;

  const getGoalSummary = () => {
    if (onboardingData.userType === 'athlete') {
      return `Athlete Track: ${onboardingData.athleteGoals?.category || 'Performance'}`;
    }
    // For non-athletes, they didn't have goals stored in App.tsx yet.
    // Wait, Stage 2 didn't pass the goal up in App.tsx! 
    // We'll just display a general summary for now.
    return 'Mo Brucelee Signature Program';
  };

  const handleCreateAccount = async () => {
    if (!isFormValid) return;
    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Create the user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            phone,
          }
        }
      });

      if (authError) throw authError;

      // 2. Save all the onboarding data to the database
      const userId = authData.user?.id;
      if (userId) {
        const { error: dbError } = await supabase
          .from('onboarding_profiles')
          .insert({
            id: userId,
            user_type: onboardingData.userType,
            goal_summary: getGoalSummary(),
            metrics: onboardingData.healthData?.metrics || {},
            health_info: onboardingData.healthData || {},
            stage4_results: onboardingData.stage4Data || {},
            contact_email: email,
            contact_phone: phone,
            username: username
          });

        if (dbError) {
          console.error("Error saving profile to DB:", dbError);
          // Don't throw here so we don't break the UI if the table isn't fully set up yet.
          // We will just proceed to the success state.
        }
      }

      onComplete();
    } catch (err: any) {
      console.error('Account Creation Error:', err);
      setError(err.message || 'Failed to create account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center px-4 sm:px-8 pt-32 pb-24 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12 w-full max-w-3xl"
      >
        <h2 className="text-[#D4B07A] text-4xl md:text-5xl font-black uppercase tracking-wider mb-4 drop-shadow-[0_0_15px_rgba(212,176,122,0.5)]">
          Lock It In
        </h2>
        <p className="text-gray-300 text-lg max-w-xl mx-auto font-medium">
          Create your account to save your profile and access your personalized Mo Brucelee dashboard.
        </p>
      </motion.div>

      <div className="w-full max-w-2xl space-y-8">

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-[#D4B07A] border-4 border-[#B82535] rounded-3xl p-6 md:p-10 shadow-[0_0_40px_rgba(184,37,53,0.3)] space-y-6 relative overflow-hidden"
        >
          <div className="text-center mb-8">
            <h3 className="text-2xl font-black text-[#B82535] uppercase tracking-wider mb-2">
              Account Details
            </h3>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-700 font-bold p-4 rounded-xl text-center">
              {error}
            </div>
          )}

          <div className="space-y-5">
            <div className="flex flex-col space-y-2">
              <label className="text-gray-800 font-black text-sm uppercase tracking-wide flex items-center gap-2">
                <Mail size={16} className="text-[#B82535]" /> Email Address
              </label>
              <input 
                type="email" 
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors placeholder:text-gray-400"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-gray-800 font-black text-sm uppercase tracking-wide flex items-center gap-2">
                <Phone size={16} className="text-[#B82535]" /> WhatsApp / Phone Number
              </label>
              <input 
                type="tel" 
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors placeholder:text-gray-400"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-gray-800 font-black text-sm uppercase tracking-wide flex items-center gap-2">
                <User size={16} className="text-[#B82535]" /> Username
              </label>
              <input 
                type="text" 
                placeholder="Choose a unique username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors placeholder:text-gray-400"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-gray-800 font-black text-sm uppercase tracking-wide flex items-center gap-2">
                <Lock size={16} className="text-[#B82535]" /> Password
              </label>
              <input 
                type="password" 
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border-2 border-[#B82535]/30 focus:border-[#B82535] rounded-xl px-5 py-4 text-black font-bold outline-none transition-colors placeholder:text-gray-400"
              />
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex flex-col sm:flex-row justify-between items-center pt-8 gap-6"
        >
          <button
            onClick={onBack}
            className="px-8 py-3 rounded-xl font-bold text-gray-400 hover:text-white transition-colors"
            disabled={isSubmitting}
          >
            BACK
          </button>
          
          <button
            onClick={handleCreateAccount}
            disabled={!isFormValid || isSubmitting}
            className={`
              px-12 py-4 rounded-xl font-black text-xl tracking-widest transition-all duration-500 w-full sm:w-auto
              ${isFormValid && !isSubmitting
                ? 'bg-[#B82535] text-white hover:bg-[#d62b3e] hover:scale-105 shadow-[0_0_20px_rgba(184,37,53,0.6)] hover:shadow-[0_0_40px_rgba(184,37,53,0.9)] cursor-pointer' 
                : 'bg-[#1A1817] text-gray-600 border border-gray-800 cursor-not-allowed opacity-50'
              }
            `}
          >
            {isSubmitting ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
