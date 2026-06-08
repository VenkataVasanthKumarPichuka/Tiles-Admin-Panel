// Login.jsx
import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Shield, Sparkles } from "lucide-react";

const BASE_URL = "https://tiles-backend-ecommerce.onrender.com/api/admin";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm]                 = useState({ email: "", password: "" });
  const [errors, setErrors]             = useState({});
  const [loading, setLoading]           = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const existingToken = localStorage.getItem("adminToken");
  if (existingToken) {
    return <Navigate to="/admin" replace />;
  }

  const validate = () => {
    const errs = {};
    if (!form.email.trim())
      errs.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      errs.email = "Enter a valid email address";
    if (!form.password)
      errs.password = "Password is required";
    else if (form.password.length < 8)
      errs.password = "Password must be at least 8 characters";
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    try {
      const { data } = await axios.post(`${BASE_URL}/login`, {
        email:    form.email.trim().toLowerCase(),
        password: form.password,
      });

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminInfo", JSON.stringify(data.admin ?? data));

      toast.success("", { duration: 5000 });
      setTimeout(() => navigate("/admin"), 900);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.error   ||
        "Invalid email or password",
        { duration: 5000 }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 5000,
          style: {
            background: "#ffffff",
            color: "#1e293b",
            border: "1px solid #0070ad",
            fontFamily: "system-ui, sans-serif",
            fontSize: "13px",
            boxShadow: "0 8px 32px rgba(0,112,173,0.15)",
          },
        }}
      />

      <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50">
        
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-[#0070ad]/5 blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-[#00a8e8]/5 blur-[100px]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,112,173,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,112,173,0.03)_1px,transparent_1px)] bg-[size:80px_80px]" />
        </div>

        <div className="relative z-10 w-full max-w-[440px] mx-4 sm:mx-6">
          
          <div className="relative bg-white rounded-3xl border border-slate-200/60 shadow-[0_20px_60px_rgba(0,0,0,0.08)] overflow-hidden">
            
            <div className="h-1.5 w-full bg-gradient-to-r from-[#005078] via-[#0070ad] to-[#00a8e8]" />

            <div className="px-6 sm:px-10 py-8 sm:py-12">
              
              <div className="flex flex-col items-center mb-8 animate-[fadeIn_0.5s_ease-out]">
                <div className="relative mb-5">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#005078] via-[#0070ad] to-[#00a8e8] flex items-center justify-center shadow-xl shadow-[#0070ad]/30 ring-4 ring-[#0070ad]/10">
                    <svg width="56" height="56" viewBox="0 0 100 100" fill="none" className="drop-shadow-md">
                      <rect x="10" y="10" width="22" height="22" rx="2" fill="#005078" />
                      <rect x="39" y="10" width="22" height="22" rx="2" fill="#0070ad" />
                      <rect x="68" y="10" width="22" height="22" rx="2" fill="#00a8e8" />
                      <rect x="10" y="39" width="22" height="22" rx="2" fill="#0070ad" />
                      <rect x="39" y="39" width="22" height="22" rx="2" fill="#00a8e8" />
                      <rect x="68" y="39" width="22" height="22" rx="2" fill="#7dd3fc" />
                      <rect x="10" y="68" width="22" height="22" rx="2" fill="#00a8e8" />
                      <rect x="39" y="68" width="22" height="22" rx="2" fill="#7dd3fc" />
                      <rect x="68" y="68" width="22" height="22" rx="2" fill="#bae6fd" />
                    </svg>
                  </div>
                  <div className="absolute -inset-3 rounded-3xl border-2 border-[#0070ad]/20 animate-ping opacity-30" />
                </div>

                <div className="text-center">
                  <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                    A1 <span className="text-[#0070ad]">Tiles</span>
                  </h1>
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <Shield className="w-4 h-4 text-[#0070ad]" />
                    <span className="text-xs font-semibold text-[#64748b] uppercase tracking-widest">
                      Admin Portal
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-center mb-8 animate-[fadeIn_0.6s_ease-out_0.1s_both]">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">
                </h2>
                <p className="text-sm text-slate-500">
                  Sign in to manage your tile inventory and orders
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-5 animate-[fadeIn_0.7s_ease-out_0.2s_both]">
                
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider ml-1">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0070ad] transition-colors group-focus-within:text-[#005078]">
                      <Mail className="w-5 h-5" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="admin@a1tiles.com"
                      autoComplete="email"
                      className={`w-full pl-12 pr-4 py-4 rounded-xl bg-slate-50 border-2 text-slate-800 placeholder-slate-400 transition-all duration-200 outline-none
                        ${errors.email 
                          ? "border-red-400 bg-red-50" 
                          : "border-slate-200 focus:border-[#0070ad] focus:bg-white focus:shadow-[0_0_0_4px_rgba(0,112,173,0.1)]"
                        }
                      `}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-red-500 flex items-center gap-1 ml-1 animate-[shake_0.3s_ease-in-out]">
                      <Sparkles className="w-3 h-3" />
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider ml-1">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0070ad] transition-colors group-focus-within:text-[#005078]">
                      <Lock className="w-5 h-5" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className={`w-full pl-12 pr-12 py-4 rounded-xl bg-slate-50 border-2 text-slate-800 placeholder-slate-400 transition-all duration-200 outline-none
                        ${errors.password 
                          ? "border-red-400 bg-red-50" 
                          : "border-slate-200 focus:border-[#0070ad] focus:bg-white focus:shadow-[0_0_0_4px_rgba(0,112,173,0.1)]"
                        }
                      `}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0070ad] transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-red-500 flex items-center gap-1 ml-1 animate-[shake_0.3s_ease-in-out]">
                      <Sparkles className="w-3 h-3" />
                      {errors.password}
                    </p>
                  )}
                </div>

                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative w-full py-4 rounded-xl bg-gradient-to-r from-[#005078] via-[#0070ad] to-[#00a8e8] text-white font-semibold text-sm tracking-wide overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,112,173,0.4)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                    
                    <span className="relative flex items-center justify-center gap-2">
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Signing in...
                        </>
                      ) : (
                        <>
                          Sign in to Dashboard
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </form>

              <div className="mt-8 pt-6 border-t border-slate-200 animate-[fadeIn_0.8s_ease-out_0.3s_both]">
                <div className="flex items-center justify-center gap-3 text-slate-500 text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span>System Operational</span>
                  </div>
                  <span className="text-slate-300">|</span>
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3 h-3" />
                    <span>256-bit Encryption</span>
                  </span>
                </div>
                <p className="text-center text-slate-400 text-xs mt-4">
                  © 2026 A1 Tiles. All rights reserved.
                </p>
              </div>

            </div>
          </div>

          <div className="absolute -inset-1 bg-gradient-to-r from-[#0070ad]/10 via-transparent to-[#00a8e8]/10 rounded-[2rem] blur-xl -z-10" />
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
      `}</style>
    </>
  );
}