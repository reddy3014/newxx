import React, { useState } from 'react';
import { auth, googleProvider } from '../services/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  sendEmailVerification, 
  signOut,
  sendPasswordResetEmail
} from 'firebase/auth';
import { GraduationCap, Mail, Lock, AlertCircle, ArrowRight, Loader2, ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isReset, setIsReset] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // State to handle the verification view
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        // --- LOGIN FLOW ---
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        if (!user.emailVerified) {
          // Block access, sign out, and show verification screen
          await signOut(auth);
          setVerificationEmail(user.email);
          setLoading(false);
          return;
        }
        // If verified, App.tsx onAuthStateChanged handles the redirect
      } else {
        // --- SIGN UP FLOW ---
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Send verification email
        await sendEmailVerification(user);
        
        // Do NOT sign in automatically. Sign out immediately.
        await signOut(auth);
        
        // Show verification screen
        setVerificationEmail(user.email);
      }
    } catch (err: any) {
      console.error(err);
      const errorCode = err.code;
      
      if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/wrong-password' || errorCode === 'auth/user-not-found') {
        setError('Email or password is incorrect');
      } else if (errorCode === 'auth/email-already-in-use') {
        setError('User already exists. Please sign in');
      } else if (errorCode === 'auth/weak-password') {
        setError('Password should be at least 6 characters');
      } else if (errorCode === 'auth/invalid-email') {
        setError('Please enter a valid email address');
      } else {
        setError('An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Even with Google, we enforce verification (though usually auto-verified by Google)
      if (!result.user.emailVerified) {
        await signOut(auth);
        setVerificationEmail(result.user.email);
      }
      // Success handled by App.tsx
    } catch (err: any) {
      console.error(err);
      setError('Failed to sign in with Google. Please try again.');
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccessMessage("Password reset link sent! Please check your inbox.");
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found') {
        setError("No account found with this email.");
      } else if (err.code === 'auth/invalid-email') {
        setError("Please enter a valid email address.");
      } else {
        setError("Failed to send reset email. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // --- RENDER: Verification Screen ---
  if (verificationEmail) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center items-center p-4 relative overflow-hidden transition-colors duration-300">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-full bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent opacity-50"></div>
        </div>

        <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 text-center relative z-10 animate-scale-in">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
              <Mail size={32} />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">Check your inbox</h2>
            
            <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed text-sm">
              We have sent a verification email to <br/> <span className="font-semibold text-gray-900 dark:text-white">{verificationEmail}</span>. 
              <br/>Please verify it and log in.
            </p>

            <button
              onClick={() => {
                setVerificationEmail(null);
                setIsLogin(true);
                setError(null);
                setPassword('');
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center"
            >
              <ArrowLeft size={18} className="mr-2" />
              Back to Login
            </button>
        </div>
      </div>
    );
  }

  // --- RENDER: Reset Password Screen ---
  if (isReset) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center items-center p-4 relative overflow-hidden transition-colors duration-300">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-lg h-full bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent opacity-50"></div>
        </div>

        <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 text-center relative z-10 animate-scale-in">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
              <KeyRound size={32} />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">Reset Password</h2>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6 text-sm">
              Enter your email address and we'll send you a link to reset your password.
            </p>

            {error && (
              <div className="flex items-start bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-3 mb-6 text-sm text-red-600 dark:text-red-400 text-left animate-fade-in">
                <AlertCircle size={18} className="mr-2 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
               <div className="flex items-start bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-xl p-3 mb-6 text-sm text-green-600 dark:text-green-400 text-left animate-fade-in">
                <CheckCircle2 size={18} className="mr-2 mt-0.5 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div className="text-left">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 ml-1 mb-1.5">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 dark:border-gray-600 rounded-xl leading-5 bg-white dark:bg-gray-900/50 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all shadow-sm"
                    placeholder="student@university.edu"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !!successMessage}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : 'Send Reset Link'}
              </button>
            </form>

            <button
              onClick={() => {
                setIsReset(false);
                setError(null);
                setSuccessMessage(null);
              }}
              className="mt-6 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-medium flex items-center justify-center w-full"
            >
              <ArrowLeft size={16} className="mr-1.5" />
              Back to Login
            </button>
        </div>
      </div>
    );
  }

  // --- RENDER: Login/Signup Screen ---
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
       {/* Background Elements */}
       <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 dark:bg-purple-900/20 rounded-full blur-[100px] opacity-40"></div>
          <div className="absolute top-20 -left-20 w-72 h-72 bg-blue-300 dark:bg-blue-900/20 rounded-full blur-[80px] opacity-40"></div>
          <div className="absolute -bottom-40 left-20 w-80 h-80 bg-indigo-300 dark:bg-indigo-900/20 rounded-full blur-[100px] opacity-40"></div>
       </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center mb-6">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-600/30 transform transition-transform hover:scale-105">
                <GraduationCap className="h-10 w-10 text-white" />
            </div>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
          {isLogin ? 'Welcome back' : 'Create an account'}
        </h2>
        <p className="text-center text-sm text-gray-600 dark:text-gray-400 max-w-xs mx-auto mb-8">
          {isLogin ? 'Enter your details to access your budget.' : 'Start managing your student finances today.'}
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-[420px] relative z-10 px-4 sm:px-0">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md py-8 px-6 shadow-2xl shadow-gray-200/50 dark:shadow-none rounded-3xl border border-white/50 dark:border-gray-700/50 sm:px-10">
          
            {error && (
              <div className="flex items-start bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl p-3 mb-6 text-sm text-red-600 dark:text-red-400 animate-fade-in">
                <AlertCircle size={18} className="mr-2 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAuth} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 ml-1 mb-1.5">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 dark:border-gray-600 rounded-xl leading-5 bg-white dark:bg-gray-900/50 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all shadow-sm"
                    placeholder="student@university.edu"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 ml-1 mb-1.5">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 dark:border-gray-600 rounded-xl leading-5 bg-white dark:bg-gray-900/50 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-all shadow-sm"
                    placeholder="••••••••"
                  />
                </div>
                {/* Forgot Password Link */}
                {isLogin && (
                  <div className="flex justify-end mt-1">
                    <button
                      type="button" 
                      onClick={() => {
                        setIsReset(true);
                        setError(null);
                        setSuccessMessage(null);
                      }}
                      className="text-xs font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg shadow-blue-600/20 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all active:scale-[0.98] mt-2"
              >
                {loading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    {isLogin ? 'Sign In' : 'Create Account'}
                    <ArrowRight size={18} className="ml-2" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 font-medium text-xs uppercase">Or continue with</span>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full flex justify-center items-center px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl shadow-sm bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all active:scale-[0.99]"
                >
                  <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Google
                </button>
              </div>
            </div>

            <div className="mt-8 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                {isLogin ? "New here?" : "Already have an account?"}{' '}
                <button
                    onClick={() => {
                    setIsLogin(!isLogin);
                    setError(null);
                    setEmail('');
                    setPassword('');
                    }}
                    className="font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors ml-1"
                >
                    {isLogin ? 'Create Account' : 'Sign In'}
                </button>
                </p>
            </div>
        </div>
      </div>
      
       {/* Footer */}
       <div className="mt-8 text-center text-xs text-gray-400 dark:text-gray-500 relative z-10 px-4">
            <p>&copy; {new Date().getFullYear()} EduSpend. Designed for students.</p>
        </div>
    </div>
  );
};