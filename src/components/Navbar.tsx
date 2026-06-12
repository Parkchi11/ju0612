import React, { useState } from "react";
import { logoutUser } from "../lib/localAuth";
import { Utensils, Calendar, User, LogIn, LogOut, Menu, X, ShieldAlert } from "lucide-react";
import { AppView } from "../types";

interface NavbarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  currentUser: any;
  isAdmin: boolean;
}

export default function Navbar({ currentView, setView, currentUser, isAdmin }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    try {
      logoutUser();
      // Notify components about authentication status updates
      window.dispatchEvent(new Event("local-auth-change"));
      setView("home");
      setIsOpen(false);
    } catch (err) {
      console.error("登出失敗:", err);
    }
  };

  const navTo = (view: AppView) => {
    setView(view);
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-bg-sand/90 backdrop-blur-md border-b border-border-beige shadow-sm" id="main-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo Section */}
          <div className="flex items-center">
            <button
              onClick={() => navTo("home")}
              className="flex items-center space-x-2.5 text-brand-olive hover:text-brand-olive-dark font-bold text-2xl tracking-tight transition duration-150"
              id="navbar-logo-btn"
            >
              <Utensils className="h-5 w-5 text-brand-olive stroke-[1.5]" />
              <span className="font-serif italic font-bold">L'Essence <span className="font-sans text-xs not-italic tracking-[0.2em] uppercase opacity-60 ml-1.5 border-l border-border-beige pl-2">極致美饌</span></span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1.5">
            <button
              onClick={() => navTo("home")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider transition-all duration-200 ${
                currentView === "home"
                  ? "bg-brand-olive text-white font-semibold"
                  : "text-brand-olive/80 hover:bg-border-beige/50 hover:text-brand-olive"
              }`}
              id="nav-home-btn"
            >
              首頁介紹
            </button>
            <button
              onClick={() => navTo("book")}
              className={`px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider transition-all duration-200 ${
                currentView === "book"
                  ? "bg-brand-olive text-white font-semibold"
                  : "text-brand-olive/80 hover:bg-border-beige/50 hover:text-brand-olive"
              }`}
              id="nav-book-btn"
            >
              線上預約
            </button>

            {currentUser ? (
              <>
                <button
                  onClick={() => navTo("my-reservations")}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider transition-all duration-200 ${
                    currentView === "my-reservations"
                      ? "bg-brand-olive text-white font-semibold"
                      : "text-brand-olive/80 hover:bg-border-beige/50 hover:text-brand-olive"
                  }`}
                  id="nav-my-bookings-btn"
                >
                  我的預約
                </button>

                {isAdmin && (
                  <button
                    onClick={() => navTo("admin")}
                    className={`flex items-center space-x-1 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-brand-olive text-brand-olive bg-white/50 hover:bg-brand-olive hover:text-white transition-all duration-200 ${
                      currentView === "admin" ? "bg-brand-olive text-white" : ""
                    }`}
                    id="nav-admin-btn"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>管理後台</span>
                  </button>
                )}

                <div className="h-4 w-[1px] bg-border-beige mx-2" />

                <div className="flex items-center space-x-2 text-brand-olive bg-white border border-border-beige px-3 py-1.5 rounded-full text-xs font-medium" id="user-display">
                  <User className="h-3.5 w-3.5 text-brand-olive/50" />
                  <span className="truncate max-w-[120px]">{currentUser.displayName || currentUser.email}</span>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider text-brand-olive/70 hover:bg-border-beige/50 hover:text-brand-olive transition-colors"
                  id="nav-logout-btn"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>登出</span>
                </button>
              </>
            ) : (
              <>
                <div className="h-4 w-[1px] bg-border-beige mx-2" />
                <button
                  onClick={() => navTo("auth")}
                  className="px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider text-brand-olive hover:bg-border-beige/50 transition-colors"
                  id="nav-login-btn"
                >
                  登入
                </button>
                <button
                  onClick={() => navTo("auth")}
                  className="px-5 py-2 bg-brand-olive border border-brand-olive text-white hover:bg-brand-olive-dark hover:border-brand-olive-dark text-xs font-bold uppercase tracking-widest rounded-full transition-all duration-200"
                  id="nav-register-btn"
                >
                  註冊成員
                </button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-brand-olive hover:text-brand-olive-dark hover:bg-border-beige focus:outline-none transition duration-150"
              aria-expanded="false"
              id="mobile-menu-toggle"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-bg-sand border-b border-border-beige px-4 pt-2 pb-4 space-y-1 shadow-md animate-in slide-in-from-top-4 duration-200" id="mobile-menu-container">
          <button
            onClick={() => navTo("home")}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium uppercase tracking-wider text-brand-olive hover:bg-border-beige"
            id="mobile-nav-home"
          >
            首頁介紹
          </button>
          <button
            onClick={() => navTo("book")}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium uppercase tracking-wider text-brand-olive hover:bg-border-beige"
            id="mobile-nav-book"
          >
            線上預約
          </button>

          {currentUser ? (
            <>
              <button
                onClick={() => navTo("my-reservations")}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium uppercase tracking-wider text-brand-olive hover:bg-border-beige"
                id="mobile-nav-bookings"
              >
                我的預約
              </button>

              {isAdmin && (
                <button
                  onClick={() => navTo("admin")}
                  className="flex items-center space-x-2 w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium uppercase tracking-wider text-brand-olive bg-white border border-border-beige"
                  id="mobile-nav-admin"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>管理後台</span>
                </button>
              )}

              <div className="border-t border-border-beige my-2 pt-2">
                <div className="px-3 py-2 text-xs text-brand-olive font-medium bg-white border border-border-beige rounded-lg flex items-center space-x-2 mb-2">
                  <User className="h-4 w-4 text-brand-olive/50" />
                  <span className="truncate">{currentUser.displayName || currentUser.email}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium uppercase tracking-wider text-brand-olive/75 hover:bg-border-beige"
                  id="mobile-nav-logout"
                >
                  <LogOut className="h-4 w-4" />
                  <span>登出</span>
                </button>
              </div>
            </>
          ) : (
            <div className="border-t border-border-beige pt-3 flex flex-col space-y-2">
              <button
                onClick={() => navTo("auth")}
                className="w-full text-center py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-border-beige text-brand-olive hover:bg-border-beige/50"
                id="mobile-nav-login"
              >
                登入
              </button>
              <button
                onClick={() => navTo("auth")}
                className="w-full text-center py-2.5 rounded-full text-xs font-bold uppercase tracking-widest bg-brand-olive text-white hover:bg-brand-olive-dark"
                id="mobile-nav-register"
              >
                註冊成員
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
