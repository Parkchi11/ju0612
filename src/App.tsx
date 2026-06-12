/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { db } from "./firebase";
import { getCurrentUser } from "./lib/localAuth";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { AppView, RestaurantSetting } from "./types";
import Navbar from "./components/Navbar";
import RestaurantShowcase from "./components/RestaurantShowcase";
import BookingForm from "./components/BookingForm";
import MyReservations from "./components/MyReservations";
import AdminDashboard from "./components/AdminDashboard";
import AuthInterface from "./components/AuthInterface";
import { ShieldAlert, Sparkles, Utensils, HelpCircle, ArrowRight, UserCheck } from "lucide-react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [currentView, setView] = useState<AppView>("home");
  
  // Real-time Administrator list fetched from Firestore
  const [adminEmails, setAdminEmails] = useState<string[]>(["sk48556174@gmail.com"]);
  // Developer override state to allow easy testing of administrator capabilities
  const [devAdminOverride, setDevAdminOverride] = useState(false);

  // 1. Sync and listen to Local Storage Authentication status changes
  useEffect(() => {
    const syncUser = () => {
      const user = getCurrentUser();
      setCurrentUser(user);
      setAuthReady(true);
    };

    syncUser();

    // Listen to local auth events for reactive synchronization
    window.addEventListener("local-auth-change", syncUser);
    return () => {
      window.removeEventListener("local-auth-change", syncUser);
    };
  }, []);

  // 2. Fetch/Listen-to Admin Email list from global Firestore config
  useEffect(() => {
    if (!db) return;

    const unsubscribe = onSnapshot(
      doc(db, "settings", "restaurant"),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as RestaurantSetting;
          if (data.adminEmails && data.adminEmails.length > 0) {
            setAdminEmails(data.adminEmails);
          }
        }
      },
      (err) => {
        console.warn("使用硬編碼預設管理員帳號:", err);
      }
    );

    return () => unsubscribe();
  }, []);

  // Check if current user is an administrator
  const userEmailNormalized = currentUser?.email?.toLowerCase() || "";
  const isUserAdmin = currentUser && (
    adminEmails.map(e => e.toLowerCase()).includes(userEmailNormalized) ||
    userEmailNormalized === "sk48556174@gmail.com" ||
    devAdminOverride
  );

  // Developer quick toggle
  const toggleDevAdminOverride = () => {
    setDevAdminOverride(!devAdminOverride);
  };

  // Helper trigger to route to auth screen with specific view destination
  const checkAuthAndRoute = (targetView: AppView) => {
    if (currentUser) {
      setView(targetView);
    } else {
      setView("auth");
    }
  };

  // Render individual views
  const renderViewContent = () => {
    switch (currentView) {
      case "home":
        return (
          <div className="space-y-16 py-4 animate-in fade-in duration-200">
            <RestaurantShowcase />
            
            {/* Quick RSVP CTA section */}
            <div className="bg-brand-olive text-white rounded-3xl p-8 sm:p-14 text-center space-y-6 shadow-md relative overflow-hidden" id="quick-rsvp-card">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.06),transparent)] pointer-events-none" />
              <div className="relative z-10 max-w-2xl mx-auto space-y-5">
                <div className="inline-flex p-3 bg-white/10 text-bg-sand rounded-full mx-auto">
                  <Utensils className="h-5 w-5 stroke-[1.5]" />
                </div>
                <h2 className="text-3xl sm:text-4xl font-serif italic tracking-tight text-bg-sand">品味非凡，即刻鎖定專屬席次</h2>
                <p className="text-xs sm:text-sm text-bg-sand/80 leading-relaxed font-sans max-w-xl mx-auto font-light tracking-wide">
                  大廳位置有限，我們實施每日限額席次管理。現在填寫基本聯絡資訊，由主廚管理團隊即時審查為您一秒鎖定席位。
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => checkAuthAndRoute("book")}
                    className="bg-bg-sand hover:bg-white text-brand-olive hover:scale-[1.02] transform transition-all duration-200 font-bold px-10 py-3.5 rounded-full shadow-sm text-xs uppercase tracking-widest cursor-pointer"
                    id="cta-book-btn"
                  >
                    進入線上預約
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case "book":
        if (!currentUser) {
          return (
            <div className="py-12 animate-in fade-in" id="booking-unauth-view">
              <AuthInterface onSuccess={(user) => { setCurrentUser(user); setView("book"); }} />
            </div>
          );
        }
        return (
          <div className="py-6 animate-in fade-in" id="booking-form-container">
            <BookingForm currentUser={currentUser} onSuccess={() => setView("my-reservations")} />
          </div>
        );

      case "my-reservations":
        if (!currentUser) {
          return (
            <div className="py-12 animate-in fade-in" id="myreservations-unauth-view">
              <AuthInterface onSuccess={(user) => { setCurrentUser(user); setView("my-reservations"); }} />
            </div>
          );
        }
        return (
          <div className="py-6 animate-in fade-in" id="my-reservations-container">
            <MyReservations currentUser={currentUser} onGoToBook={() => setView("book")} />
          </div>
        );

      case "admin":
        if (!isUserAdmin) {
          return (
            <div className="max-w-md mx-auto text-center py-16 bg-white border border-border-beige rounded-2xl p-8 space-y-6 shadow-sm mt-6" id="unauthorized-admin-view">
              <div className="w-14 h-14 bg-bg-sand text-brand-olive rounded-full flex items-center justify-center mx-auto border border-border-beige">
                <ShieldAlert className="h-6 w-6 stroke-[1.5]" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-serif font-bold text-text-charcoal">您目前不具有管理員權限</h2>
                <p className="text-xs text-brand-olive/70 leading-relaxed font-sans">
                  本系統管理面板僅對登錄了 <strong>{adminEmails.join("、")}</strong> 等安全郵箱的帳號開放。
                </p>
              </div>
              <div className="bg-bg-sand p-5 rounded-xl border border-dashed border-border-beige text-left space-y-3">
                <span className="text-[10px] font-bold text-brand-olive-light uppercase tracking-widest block font-sans">測試助手提示</span>
                <p className="text-[11px] text-brand-olive/80 leading-normal font-sans">
                  如果您想直接測試或檢視管理員後台的功能與代碼，可以點擊下方「開發者切換」，直接進入模擬狀態。
                </p>
                <button
                  type="button"
                  onClick={toggleDevAdminOverride}
                  className="w-full mt-2 text-center bg-brand-olive hover:bg-brand-olive-dark text-white font-bold py-2.5 rounded-full text-xs uppercase tracking-widest transition cursor-pointer"
                >
                  啟用開發者模擬管理員身份
                </button>
              </div>
            </div>
          );
        }
        return (
          <div className="animate-in fade-in duration-150" id="admin-panel-container">
            <AdminDashboard currentUser={currentUser} testAdminSetting={toggleDevAdminOverride} />
          </div>
        );

      case "auth":
        return (
          <div className="py-12 animate-in fade-in" id="auth-view-container">
            <AuthInterface onSuccess={(user) => { setCurrentUser(user); setView("my-reservations"); }} />
          </div>
        );

      default:
        return <div>View not found</div>;
    }
  };

  // Full Page Preloader prior to Firebase Handshake completion
  if (!authReady) {
    return (
      <div className="fixed inset-0 bg-bg-sand flex flex-col items-center justify-center space-y-5 z-50 animate-in fade-in" id="global-preloader">
        <div className="w-10 h-10 border-2 border-brand-olive border-t-transparent rounded-full animate-spin" />
        <div className="text-center space-y-2">
          <h3 className="text-lg font-serif italic text-brand-olive-dark tracking-tight">L'Essence 極致美饌</h3>
          <p className="text-xs text-brand-olive/60 tracking-wider uppercase font-sans">正在與安全雲端資料庫建立對等連接...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-sand flex flex-col text-text-charcoal selection:bg-brand-olive/10 selection:text-brand-olive-dark font-sans" id="app-viewport">
      
      {/* Developer Banner helper */}
      {currentUser && (
        <div className="bg-[#444430] text-[#F9F8F6]/90 border-b border-[#2D2D20] text-center py-2 px-4 flex flex-wrap justify-center items-center gap-3 text-[11px] font-sans" id="dev-helper-bar">
          <span className="inline-flex items-center space-x-1.5 font-bold text-bg-sand uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 text-white animate-pulse" />
            <span>【系統開發模式】</span>
          </span>
          <span className="opacity-75">
            當前帳號：<strong className="text-white font-mono">{currentUser.email}</strong>
          </span>
          <span className="opacity-75">
            管理員身份：
            {isUserAdmin ? (
              <span className="text-emerald-300 font-bold">✔ 已授權 (管理員)</span>
            ) : (
              <span className="text-bg-sand/60 font-bold">一般會員</span>
            )}
          </span>
          <button
            onClick={toggleDevAdminOverride}
            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition ${
              devAdminOverride
                ? "bg-white/20 border-white text-white hover:bg-white/30"
                : "bg-brand-olive border-brand-olive-light text-bg-sand hover:bg-brand-olive-light"
            }`}
          >
            {devAdminOverride ? "關閉模擬管理員" : "切換模擬管理員角色"}
          </button>
        </div>
      )}

      {/* Top Navigation Bar */}
      <Navbar
        currentView={currentView}
        setView={setView}
        currentUser={currentUser}
        isAdmin={!!isUserAdmin}
      />

      {/* Main viewport block */}
      {currentView === "admin" && isUserAdmin ? (
        // The admin view utilizes its own inner sidebar layouts, bypass outer wrapper
        <main className="flex-grow">{renderViewContent()}</main>
      ) : (
        <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full animate-in fade-in duration-300">
          {renderViewContent()}
        </main>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-border-beige mt-16 py-12 text-center text-xs text-brand-olive" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="font-serif italic text-base text-brand-olive-dark">L'Essence 極致美饌股份有限公司 © 2026. 台北信義私廚席位預約專利技術支援</p>
          <p className="max-w-xl mx-auto leading-relaxed text-brand-olive/60 font-sans font-light">
            本餐廳採取會員實名制預約，所有時段容量經由雲端資料庫（Cloud Firestore）即時運算鎖定。完成預訂後，請於該用餐時段準時入席，逾時將不予保留。
          </p>
        </div>
      </footer>
    </div>
  );
}
