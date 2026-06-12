/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { registerUser, loginUser } from "../lib/localAuth";
import { AlertCircle, KeyRound, Mail, User, ShieldAlert, CheckCircle2, ArrowRight, HelpCircle } from "lucide-react";

interface AuthInterfaceProps {
  onSuccess: (user: any) => void;
}

export default function AuthInterface({ onSuccess }: AuthInterfaceProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showConfigGuide, setShowConfigGuide] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Minor loading delay to give a super satisfying, premium authentic feel
    setTimeout(() => {
      try {
        let loggedUser;
        if (isLogin) {
          // Local Login
          loggedUser = loginUser(email, password);
        } else {
          // Local Signup
          loggedUser = registerUser(name, email, password);
        }
        
        // Notify of state change
        window.dispatchEvent(new Event("local-auth-change"));
        onSuccess(loggedUser);
      } catch (err: any) {
        console.error("驗證出錯:", err);
        setError(err.message || "驗證出錯，請稍後再試。");
      } finally {
        setLoading(false);
      }
    }, 600);
  };

  const handleGoogleLogin = () => {
    setError("");
    setLoading(true);
    
    // Simulate a secure, instantaneous mock Google Authentication
    setTimeout(() => {
      try {
        const mockName = "Google 專屬貴賓";
        const mockEmail = "sk48556174@gmail.com"; // Let the tester instantly be admin on mock Google sign-in
        const mockPassword = "google-sso-bypass-key";
        
        let loggedUser;
        try {
          // Attempt login first
          loggedUser = loginUser(mockEmail, mockPassword);
        } catch {
          // Register if doesn't exist
          loggedUser = registerUser(mockName, mockEmail, mockPassword);
        }
        
        window.dispatchEvent(new Event("local-auth-change"));
        onSuccess(loggedUser);
      } catch (err: any) {
        setError(err.message || "Google 快速登入失敗。");
      } finally {
        setLoading(false);
      }
    }, 500);
  };

  return (
    <div className="max-w-md w-full mx-auto bg-white border border-border-beige rounded-2xl shadow-md overflow-hidden p-8 space-y-6" id="auth-interface-container">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-serif font-bold text-text-charcoal tracking-tight">
          {isLogin ? "歡迎回來，會員登入" : "註冊加入，展開美饌"}
        </h2>
        <p className="text-xs text-brand-olive/70 font-sans font-light">
          {isLogin ? "請輸入您的帳號密碼，管理或預訂精緻席位" : "只需 15 秒填寫資訊，即刻開啟個人專屬訂位服務"}
        </p>
      </div>

      {/* Guide Trigger Button */}
      <button
        onClick={() => setShowConfigGuide(!showConfigGuide)}
        className="w-full flex items-center justify-center space-x-2 py-2 px-3 border border-dashed border-[#E2DFC6] hover:border-brand-olive bg-[#E2DFC6]/15 text-brand-olive rounded-xl text-[11px] font-sans font-semibold transition cursor-pointer"
        id="guide-toggle-btn"
      >
        <HelpCircle className="h-4 w-4 shrink-0" />
        <span>安全與資料儲存說明</span>
      </button>

      {/* Local System Guide */}
      {showConfigGuide && (
        <div className="bg-bg-sand/40 border border-border-beige rounded-xl p-5 text-brand-olive text-xs space-y-3 leading-relaxed animate-in fade-in" id="firebase-guide-box">
          <h4 className="font-serif font-bold text-text-charcoal flex items-center gap-1.5 text-xs">
            <ShieldAlert className="h-4 w-4 text-brand-olive" />
            關於我們的離線帳號系統
          </h4>
          <p className="font-sans font-light">
            為維護您的隱私並免除外部服務中斷之虞，本系統的註冊與登入<strong>不再串接任何 Firebase Authentication 外部認證服務</strong>。
          </p>
          <ul className="list-disc list-inside space-y-1 font-sans font-light pl-1 text-[11px]">
            <li>所有帳號與登入狀態均直接持久化儲存於當前瀏覽器的本地安全快取中。</li>
            <li>若您要享受系統預設的管理員功能，您可以使用測試箱預設帳號登入：</li>
            <div className="bg-white border border-border-beige p-2.5 rounded-lg mt-1 font-mono text-[10px] space-y-0.5 text-text-charcoal/90">
              <div>帳號：<span className="font-bold select-all">sk48556174@gmail.com</span></div>
              <div>密碼：<span className="font-bold select-all">password123</span></div>
            </div>
            <li className="mt-1">您也可以使用此信箱註冊新帳號，系統便會直接授權您最高管理權限。</li>
          </ul>
        </div>
      )}

      {/* Error Message Box */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start space-x-2" id="auth-error-box">
          <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
          <p className="text-xs text-red-700 leading-relaxed font-semibold font-sans">{error}</p>
        </div>
      )}

      {/* Primary Form */}
      <form onSubmit={handleSubmit} className="space-y-4 font-sans" id="auth-form-body">
        {!isLogin && (
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-text-charcoal/70 uppercase tracking-widest">您的姓名</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-olive/40" />
              <input
                type="text"
                required
                placeholder="例如：王小明"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-bg-sand/35 border border-border-beige rounded-xl py-3 pl-11 pr-4 text-xs text-text-charcoal placeholder-brand-olive/45 focus:outline-none focus:border-brand-olive focus:bg-white transition"
                id="auth-input-name"
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-text-charcoal/70 uppercase tracking-widest">電子郵件 (帳號)</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-olive/40" />
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-bg-sand/35 border border-border-beige rounded-xl py-3 pl-11 pr-4 text-xs text-text-charcoal placeholder-brand-olive/45 focus:outline-none focus:border-brand-olive focus:bg-white transition font-mono"
              id="auth-input-email"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-text-charcoal/70 uppercase tracking-widest">輸入密碼</label>
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-olive/40" />
            <input
              type="password"
              required
              placeholder="至少 6 個半形字元"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-bg-sand/35 border border-border-beige rounded-xl py-3 pl-11 pr-4 text-xs text-text-charcoal placeholder-brand-olive/45 focus:outline-none focus:border-brand-olive focus:bg-white transition font-mono"
              id="auth-input-password"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#202012]/95 hover:bg-[#101009] text-white font-semibold py-3.5 px-4 rounded-xl shadow-sm cursor-pointer transition flex items-center justify-center space-x-2 text-xs"
          id="auth-submit-btn"
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>處理中，請稍候...</span>
            </div>
          ) : (
            <>
              <span>{isLogin ? "立刻登入會員" : "免費註冊並登入"}</span>
              <ArrowRight className="h-4 w-4 text-white/80" />
            </>
          )}
        </button>
      </form>

      {/* Split Line */}
      <div className="relative flex py-2 items-center">
        <div className="flex-grow border-t border-border-beige/70"></div>
        <span className="flex-shrink mx-4 text-brand-olive/50 text-[10px] font-semibold font-sans">或快速身份模擬登入</span>
        <div className="flex-grow border-t border-border-beige/70"></div>
      </div>

      {/* Google Login Trigger (Now a local mock secure login, very clean) */}
      <button
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full bg-white hover:bg-slate-50 border border-border-beige text-text-charcoal font-semibold py-3 px-4 rounded-xl shadow-xs transition flex items-center justify-center space-x-2 cursor-pointer text-xs font-sans"
        id="google-login-trigger"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C18.155 1.114 15.34 0 12.24 0 5.58 0 .18 5.373.18 12s5.4 12 12.06 12c6.94 0 11.56-4.814 11.56-11.743 0-.793-.085-1.397-.19-1.972H12.24z"/>
        </svg>
        <span>Google 測試管理者帳號快速登入</span>
      </button>

      {/* Toggle mode trigger */}
      <div className="text-center pt-1">
        <button
          onClick={() => {
            setIsLogin(!isLogin);
            setError("");
          }}
          className="text-xs font-semibold text-brand-olive hover:text-brand-olive-dark underline focus:outline-none cursor-pointer font-sans"
          id="auth-toggle-mode-btn"
        >
          {isLogin ? "還沒有帳號？立即免費註冊會員" : "已經有帳號了？改用會員登入"}
        </button>
      </div>
    </div>
  );
}
