import React, { useState, useEffect } from "react";
import { db, handleFirestoreError, OperationType } from "../firebase";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  setDoc,
  query,
  orderBy
} from "firebase/firestore";
import { Reservation, RestaurantSetting, DashboardTab } from "../types";
import {
  Search,
  Calendar,
  Users,
  Shield,
  Sliders,
  CheckCircle,
  XCircle,
  TrendingUp,
  Clock,
  Settings,
  Mail,
  UserCheck,
  Plus,
  Trash2,
  Lock,
  UtensilsCrossed,
  Filter
} from "lucide-react";
import ReservationCard from "./ReservationCard";
import AdminSidebar from "./AdminSidebar";

interface AdminDashboardProps {
  currentUser: any;
  testAdminSetting?: () => void;
}

const DEFAULT_SETTINGS: RestaurantSetting = {
  capacityPerSlot: 15,
  businessHours: ["11:30", "12:00", "12:30", "13:00", "13:30", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"],
  adminEmails: ["sk48556174@gmail.com"]
};

export default function AdminDashboard({ currentUser, testAdminSetting }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("dashboard");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [settings, setSettings] = useState<RestaurantSetting>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState("");

  // Settings Edit Form State
  const [capacityInput, setCapacityInput] = useState(15);
  const [newTimeSlot, setNewTimeSlot] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // 1. Listen to real-time reservations updates from Firestore
  useEffect(() => {
    setLoading(true);
    const path = "reservations";
    const q = query(collection(db, path), orderBy("date", "desc"), orderBy("time", "asc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Reservation[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as Reservation);
        });
        setReservations(list);
        setLoading(false);
        setErrorMsg("");
      },
      (err) => {
        console.error("即時同步訂單失敗:", err);
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch (formattedError: any) {
          setErrorMsg("同步失敗。請確認您的防火牆規則是否允許本帳號讀取資料庫。");
        }
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // 2. Listen to real-time restaurant configuration setting
  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "restaurant"),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as RestaurantSetting;
          setSettings(data);
          setCapacityInput(data.capacityPerSlot);
        } else {
          // If settings document doesn't exist, create it with default parameters
          setDoc(doc(db, "settings", "restaurant"), DEFAULT_SETTINGS).catch(e => {
            console.warn("建立預設設定文檔失敗:", e);
          });
        }
      },
      (err) => {
        console.warn("無法取得線上設定:", err);
      }
    );

    return () => unsubscribe();
  }, []);

  // Action: Update Reservation Status (Confirm, Cancel, Complete)
  const handleUpdateStatus = async (id: string, newStatus: "confirmed" | "cancelled" | "completed") => {
    const path = `reservations/${id}`;
    try {
      const nowString = new Date().toISOString();
      await updateDoc(doc(db, "reservations", id), {
        status: newStatus,
        updatedAt: nowString
      });
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch (formattedError: any) {
        alert(`狀態變更失敗：${formattedError.message || "權限不足"}`);
      }
    }
  };

  // Action: Save updated Settings to Firestore
  const handleSaveSettings = async (updatedSettings: RestaurantSetting) => {
    setSettingsSaving(true);
    setSettingsSuccess(false);
    const path = "settings/restaurant";
    try {
      await setDoc(doc(db, "settings", "restaurant"), updatedSettings);
      setSettingsSuccess(true);
      setTimeout(() => setSettingsSuccess(false), 3000);
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch (formattedError: any) {
        alert(`設定儲存失敗：${formattedError.message || "您可能不是管理員或無寫入權限。"}`);
      }
    } finally {
      setSettingsSaving(false);
    }
  };

  // Helper functions for updating specific parts of Settings
  const handleUpdateCapacity = () => {
    if (capacityInput <= 0) return;
    const next = { ...settings, capacityPerSlot: capacityInput };
    handleSaveSettings(next);
  };

  const handleAddTimeSlot = () => {
    if (!newTimeSlot || settings.businessHours.includes(newTimeSlot)) return;
    const hours = [...settings.businessHours, newTimeSlot].sort();
    const next = { ...settings, businessHours: hours };
    handleSaveSettings(next);
    setNewTimeSlot("");
  };

  const handleRemoveTimeSlot = (slot: string) => {
    const hours = settings.businessHours.filter((h) => h !== slot);
    const next = { ...settings, businessHours: hours };
    handleSaveSettings(next);
  };

  const handleAddAdminEmail = () => {
    const emailStr = newAdminEmail.trim().toLowerCase();
    if (!emailStr || settings.adminEmails.includes(emailStr)) return;
    const admins = [...settings.adminEmails, emailStr];
    const next = { ...settings, adminEmails: admins };
    handleSaveSettings(next);
    setNewAdminEmail("");
  };

  const handleRemoveAdminEmail = (emailStr: string) => {
    // Keep at least one admin to avoid lockout
    if (settings.adminEmails.length <= 1) {
      alert("必須至少保留一個管理員電子郵件！");
      return;
    }
    const admins = settings.adminEmails.filter((e) => e !== emailStr);
    const next = { ...settings, adminEmails: admins };
    handleSaveSettings(next);
  };

  // ----------------------------------------------------
  // Statistics Calculations for Summary View
  // ----------------------------------------------------
  const calculateStats = () => {
    const total = reservations.length;
    const pendingList = reservations.filter((r) => r.status === "pending");
    const confirmedList = reservations.filter((r) => r.status === "confirmed");
    const completedList = reservations.filter((r) => r.status === "completed");
    const cancelledList = reservations.filter((r) => r.status === "cancelled");

    const totalDiners = reservations
      .filter((r) => r.status !== "cancelled")
      .reduce((sum, r) => sum + r.guests, 0);

    // Filter today's reservations
    const todayStr = new Date().toISOString().split("T")[0];
    const todayReservations = reservations.filter((r) => r.date === todayStr && r.status !== "cancelled");
    const todayDiners = todayReservations.reduce((sum, r) => sum + r.guests, 0);

    return {
      total,
      pending: pendingList.length,
      confirmed: confirmedList.length,
      completed: completedList.length,
      cancelled: cancelledList.length,
      totalDiners,
      todayDiners,
      todayBookings: todayReservations.length
    };
  };

  const stats = calculateStats();

  // Filter reservations in UI list
  const filteredReservations = reservations.filter((res) => {
    const matchesSearch =
      res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.phone.includes(searchQuery) ||
      res.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || res.status === statusFilter;
    const matchesDate = !dateFilter || res.date === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <div className="flex flex-col lg:flex-row h-full min-h-[calc(100vh-4rem)] bg-bg-sand text-text-charcoal relative" id="admin-dashboard-root">
      
      {/* Sidebar - Desktop */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        className="hidden lg:block w-72 shrink-0 border-r border-border-beige"
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0" id="admin-main-window">
        {/* Mobile Header Tabs Navigation */}
        <div className="lg:hidden bg-[#2D2D1E] px-4 py-3 border-b border-[#444430] flex flex-wrap gap-2" id="mobile-dashboard-tabs">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition ${
              activeTab === "dashboard" ? "bg-brand-olive text-white" : "text-bg-sand bg-brand-olive/20"
            }`}
          >
            營運總覽
          </button>
          <button
            onClick={() => setActiveTab("reservations")}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition ${
              activeTab === "reservations" ? "bg-brand-olive text-white" : "text-bg-sand bg-brand-olive/20"
            }`}
          >
            訂單管理
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition ${
              activeTab === "settings" ? "bg-brand-olive text-white" : "text-bg-sand bg-brand-olive/20"
            }`}
          >
            營業設定
          </button>
        </div>

        {/* Content Container */}
        <div className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
          {errorMsg && (
            <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-xl flex flex-col gap-2" id="admin-error-box">
              <div className="flex items-center space-x-2 text-rose-800 font-bold">
                <Shield className="h-5 w-5 text-rose-500" />
                <span>資料庫連接不對等</span>
              </div>
              <p className="text-xs text-rose-700 leading-relaxed font-semibold">{errorMsg}</p>
            </div>
          )}

          {/* ----------------------------------------------------
              TAB 1: STATISTICS DASHBOARD
              ---------------------------------------------------- */}
          {activeTab === "dashboard" && (
            <div className="space-y-8 animate-in fade-in duration-200" id="tab-dashboard-content">
              {/* Header Title */}
              <div>
                <h1 className="text-2xl font-serif italic text-text-charcoal tracking-tight font-bold">每日營運總覽</h1>
                <p className="text-xs text-brand-olive/70 font-sans font-light">掌握今日到店人數與客流概況，科學規劃備料比例</p>
              </div>

              {/* Grid Cards Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white border border-border-beige p-5 rounded-xl shadow-sm space-y-3 font-sans">
                  <div className="flex justify-between items-start text-brand-olive/70">
                    <span className="text-[9px] uppercase font-bold tracking-widest text-brand-olive/60">總累積訂單</span>
                    <TrendingUp className="h-4.5 w-4.5 text-brand-olive-light" />
                  </div>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl sm:text-3xl font-serif font-bold text-text-charcoal">{stats.total}</span>
                    <span className="text-xs text-brand-olive/60">筆</span>
                  </div>
                </div>

                <div className="bg-white border border-border-beige p-5 rounded-xl shadow-sm space-y-3 font-sans">
                  <div className="flex justify-between items-start text-amber-600">
                    <span className="text-[9px] uppercase font-bold tracking-widest text-amber-700/80">等待審核中</span>
                    <Clock className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl sm:text-3xl font-serif font-bold text-text-charcoal">{stats.pending}</span>
                    <span className="text-xs text-amber-653">筆</span>
                  </div>
                </div>

                <div className="bg-white border border-border-beige p-5 rounded-xl shadow-sm space-y-3 font-sans">
                  <div className="flex justify-between items-start text-brand-olive">
                    <span className="text-[9px] uppercase font-bold tracking-widest text-brand-olive/60">已確定出餐</span>
                    <CheckCircle className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl sm:text-3xl font-serif font-bold text-text-charcoal">{stats.confirmed}</span>
                    <span className="text-xs text-brand-olive/70">席</span>
                  </div>
                </div>

                <div className="bg-white border border-border-beige p-5 rounded-xl shadow-sm space-y-3 font-sans">
                  <div className="flex justify-between items-start text-brand-olive">
                    <span className="text-[9px] uppercase font-bold tracking-widest text-brand-olive/60">今日用餐貴賓</span>
                    <Users className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl sm:text-3xl font-serif font-bold text-text-charcoal">{stats.todayDiners}</span>
                    <span className="text-xs text-brand-olive/70">人</span>
                  </div>
                </div>
              </div>

              {/* Capacity visualization and quick listings */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Visual seat ratio loader */}
                <div className="bg-white border border-border-beige p-6 rounded-xl shadow-sm flex flex-col justify-between lg:col-span-1">
                  <div className="space-y-1">
                    <h3 className="text-sm font-serif font-bold text-text-charcoal">時段大廳總容量佔用率</h3>
                    <p className="text-[10px] text-brand-olive/60 font-sans font-light">基於當日預訂及單時段上限 {settings.capacityPerSlot} 人</p>
                  </div>

                  <div className="py-6 flex flex-col items-center justify-center space-y-3">
                    {/* Ring Ratio Visual */}
                    <div className="relative w-28 h-28 flex items-center justify-center" id="ratio-ring">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="56" cy="56" r="48" className="stroke-bg-sand fill-none" strokeWidth="8" />
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          className="stroke-brand-olive fill-none transition-all duration-500"
                          strokeWidth="8"
                          strokeDasharray={`${2 * Math.PI * 48}`}
                          strokeDashoffset={`${2 * Math.PI * 48 * (1 - Math.min(stats.todayDiners / (settings.capacityPerSlot * settings.businessHours.length), 1))}`}
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-lg font-serif font-bold text-text-charcoal">
                          {Math.round((stats.todayDiners / (settings.capacityPerSlot * settings.businessHours.length)) * 100) || 0}%
                        </span>
                        <span className="text-[8px] text-brand-olive/70 font-semibold tracking-wider uppercase">飽和度</span>
                      </div>
                    </div>

                    <div className="text-center font-sans">
                      <span className="text-xs text-brand-olive/80">今日用餐總數: <strong className="text-text-charcoal font-bold">{stats.todayDiners} 位</strong></span>
                      <span className="block text-[10px] text-brand-olive/60 mt-1">今日合計可用席次: {settings.capacityPerSlot * settings.businessHours.length} 席</span>
                    </div>
                  </div>

                  <div className="border-t border-border-beige pt-3 text-[10px] text-brand-olive/60 flex items-center gap-1.5 justify-center font-sans">
                    <Sliders className="h-3.5 w-3.5" />
                    <span>資料每 1 秒在線即時同步</span>
                  </div>
                </div>

                {/* Status Breakdown Bar List */}
                <div className="bg-white border border-border-beige p-6 rounded-xl shadow-sm lg:col-span-2 space-y-4">
                  <h3 className="text-sm font-serif font-bold text-text-charcoal">訂單狀態光譜佔比</h3>
                  <div className="space-y-4 pt-2 font-sans">
                    {/* Progress 1 */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-text-charcoal">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-brand-olive" />
                          已確認 (Confirmed)
                        </span>
                        <span>{stats.confirmed} 筆 ({stats.total ? Math.round((stats.confirmed / stats.total) * 100) : 0}%)</span>
                      </div>
                      <div className="w-full bg-bg-sand h-1.5 rounded-full overflow-hidden border border-border-beige/25">
                        <div className="bg-brand-olive h-full transition-all" style={{ width: `${stats.total ? (stats.confirmed / stats.total) * 100 : 0}%` }} />
                      </div>
                    </div>

                    {/* Progress 2 */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-text-charcoal">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                          審核中 (Pending)
                        </span>
                        <span>{stats.pending} 筆 ({stats.total ? Math.round((stats.pending / stats.total) * 100) : 0}%)</span>
                      </div>
                      <div className="w-full bg-bg-sand h-1.5 rounded-full overflow-hidden border border-border-beige/25">
                        <div className="bg-amber-500 h-full transition-all" style={{ width: `${stats.total ? (stats.pending / stats.total) * 100 : 0}%` }} />
                      </div>
                    </div>

                    {/* Progress 3 */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-text-charcoal">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-stone-700" />
                          已成行用餐完畢 (Completed)
                        </span>
                        <span>{stats.completed} 筆 ({stats.total ? Math.round((stats.completed / stats.total) * 100) : 0}%)</span>
                      </div>
                      <div className="w-full bg-bg-sand h-1.5 rounded-full overflow-hidden border border-border-beige/25">
                        <div className="bg-stone-700 h-full transition-all" style={{ width: `${stats.total ? (stats.completed / stats.total) * 100 : 0}%` }} />
                      </div>
                    </div>

                    {/* Progress 4 */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-text-charcoal">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-stone-400" />
                          已取消 (Cancelled)
                        </span>
                        <span>{stats.cancelled} 筆 ({stats.total ? Math.round((stats.cancelled / stats.total) * 100) : 0}%)</span>
                      </div>
                      <div className="w-full bg-bg-sand h-1.5 rounded-full overflow-hidden border border-border-beige/25">
                        <div className="bg-stone-400 h-full transition-all" style={{ width: `${stats.total ? (stats.cancelled / stats.total) * 100 : 0}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              TAB 2: RESERVATIONS MANAGEMENT LIST
              ---------------------------------------------------- */}
          {activeTab === "reservations" && (
            <div className="space-y-6 animate-in fade-in duration-200" id="tab-reservations-content">
              {/* Header Title */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-serif italic text-text-charcoal tracking-tight font-bold">訂位預約管理系統</h1>
                  <p className="text-xs text-brand-olive/70 font-sans font-light">篩選、審查與即時變更顧客用餐訂位狀態</p>
                </div>
                <div className="text-xs text-brand-olive font-mono bg-bg-sand/40 px-3 py-1.5 rounded-lg border border-border-beige shrink-0">
                  共篩選出: <strong className="text-brand-olive">{filteredReservations.length} / {reservations.length}</strong> 筆
                </div>
              </div>

              {/* Filters Block */}
              <div className="bg-white border border-border-beige rounded-xl p-4 sm:p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 font-sans" id="filters-form-block">
                {/* Search */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-[#5A5A40]/80 uppercase tracking-widest">搜尋顧客</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A5A40]/40" />
                    <input
                      type="text"
                      placeholder="姓名、電話、Email、單號"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-bg-sand/35 border border-border-beige rounded-xl py-2 pl-9 pr-4 text-xs font-medium text-text-charcoal focus:outline-none focus:border-brand-olive focus:bg-white transition"
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-[#5A5A40]/80 uppercase tracking-widest">狀態篩選</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-bg-sand/35 border border-border-beige rounded-xl py-1.5 px-3 text-xs font-semibold text-brand-olive focus:outline-none focus:border-brand-olive focus:bg-white transition cursor-pointer"
                  >
                    <option value="all">全部狀態 (All)</option>
                    <option value="pending">審核中 (Pending)</option>
                    <option value="confirmed">已確認 (Confirmed)</option>
                    <option value="completed">已成行 (Completed)</option>
                    <option value="cancelled">已取消 (Cancelled)</option>
                  </select>
                </div>

                {/* Date Filter */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-[#5A5A40]/80 uppercase tracking-widest">用餐日期篩選</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A5A40]/40" />
                    <input
                      type="date"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="w-full bg-bg-sand/35 border border-border-beige rounded-xl py-1.5 pl-9 pr-4 text-xs font-semibold text-brand-olive focus:outline-none focus:border-brand-olive focus:bg-white transition cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Reset trigger helper link */}
              {(searchQuery || statusFilter !== "all" || dateFilter) && (
                <div className="text-right">
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setStatusFilter("all");
                      dateFilter && setDateFilter("");
                    }}
                    className="text-xs font-semibold text-brand-olive hover:text-brand-olive-dark hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    清除所有篩選條件
                  </button>
                </div>
              )}

              {/* Loading State or Render results */}
              {loading ? (
                <div className="text-center py-20 bg-white border border-border-beige rounded-xl" id="admin-list-loading">
                  <span className="w-8 h-8 border-3 border-brand-olive border-t-transparent rounded-full animate-spin inline-block mb-3" />
                  <p className="text-xs text-brand-olive/60 font-sans">正在同步雲端資料庫...</p>
                </div>
              ) : filteredReservations.length === 0 ? (
                <div className="text-center py-16 bg-white border border-border-beige border-dashed rounded-xl text-sm text-brand-olive/60 flex flex-col items-center justify-center space-y-2 font-sans" id="admin-list-empty">
                  <UtensilsCrossed className="h-8 w-8 text-brand-olive/40 stroke-[1.5]" />
                  <p className="font-serif italic text-text-charcoal font-semibold mt-1">查無任何訂位紀錄</p>
                  <p className="text-[11px] text-[#5A5A40]/70 font-light">目前設定的篩選組合下無任何相符的訂單。</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="admin-list-grid">
                  {filteredReservations.map((res) => (
                    <ReservationCard
                      key={res.id}
                      reservation={res}
                      isAdminView={true}
                      onUpdateStatus={handleUpdateStatus}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ----------------------------------------------------
              TAB 3: SETTINGS CONFIGURATION
              ---------------------------------------------------- */}
          {activeTab === "settings" && (
            <div className="space-y-6 max-w-4xl animate-in fade-in duration-200" id="tab-settings-content">
              {/* Header Title */}
              <div>
                <h1 className="text-2xl font-serif italic text-text-charcoal tracking-tight font-bold">餐廳營業規則設定</h1>
                <p className="text-xs text-brand-olive/70 font-sans font-light">此頁可調整各時段每組/累計的席位限制，以及增加特定管理員角色</p>
              </div>

              {/* Status Alert and save feedback */}
              {settingsSuccess && (
                <div className="bg-white border-l-4 border-brand-olive p-4 rounded-xl flex items-center space-x-2 text-xs text-brand-olive font-semibold shadow-sm animate-in fade-in" id="settings-success-box">
                  <CheckCircle className="h-5 w-5 text-brand-olive shrink-0" />
                  <span>餐廳營業規則配置已成功部署至 Firestore 雲端資料庫！</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Left Forms: edit capacity */}
                <div className="bg-white border border-border-beige p-6 rounded-xl shadow-sm space-y-4 md:col-span-2">
                  <h3 className="text-md font-serif font-bold text-text-charcoal flex items-center gap-1.5 pb-2 border-b border-border-beige">
                    <Sliders className="h-4.5 w-4.5 text-brand-olive" />
                    席位與時段設定
                  </h3>

                  {/* 1. Capacity block */}
                  <div className="space-y-2 font-sans">
                    <label className="block text-xs font-bold text-text-charcoal">
                      單一時段最大承載席量 (Capacity Per Slot)
                    </label>
                    <div className="flex gap-3">
                      <input
                        type="number"
                        min="1"
                        max="200"
                        value={capacityInput}
                        onChange={(e) => setCapacityInput(Number(e.target.value))}
                        className="bg-bg-sand/35 border border-border-beige rounded-xl px-4 py-2 text-sm font-semibold max-w-[120px] text-text-charcoal"
                      />
                      <button
                        onClick={handleUpdateCapacity}
                        disabled={settingsSaving}
                        className="bg-brand-olive hover:bg-brand-olive/90 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                      >
                        儲存席數限制
                      </button>
                    </div>
                    <p className="text-[10px] text-brand-olive/60 font-light">當特定用餐時段之已確認與審核中訂單人數大於此數值，網站便會於前端即時阻擋預訂。</p>
                  </div>

                  {/* 2. Business hour blocks */}
                  <div className="space-y-3 pt-4 font-sans">
                    <label className="block text-xs font-bold text-text-charcoal">
                      營業與訂位開放時段
                    </label>

                    <div className="flex flex-wrap gap-2 py-2" id="current-timeslots-box">
                      {settings.businessHours.map((slot) => (
                        <span
                          key={slot}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#E2DFC6]/35 text-brand-olive font-bold border border-border-beige/30 rounded-xl text-xs"
                        >
                          <span>{slot}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTimeSlot(slot)}
                            className="hover:bg-brand-olive/10 p-0.5 rounded cursor-pointer text-brand-olive font-bold"
                            title="刪除此時段"
                          >
                            <XCircle className="h-3.5 w-3.5 shrink-0" />
                          </button>
                        </span>
                      ))}
                    </div>

                    {/* Add Hour field */}
                    <div className="flex gap-3 pt-1">
                      <input
                        type="text"
                        placeholder="例如：21:00 or 14:00"
                        value={newTimeSlot}
                        onChange={(e) => setNewTimeSlot(e.target.value)}
                        className="bg-bg-sand/35 border border-border-beige rounded-xl px-4 py-2 text-xs font-semibold text-text-charcoal shrink-0 max-w-[140px]"
                      />
                      <button
                        onClick={handleAddTimeSlot}
                        disabled={settingsSaving}
                        className="bg-brand-olive hover:bg-brand-olive/90 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center space-x-1 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>新增時段</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Form: Admin privileged emails */}
                <div className="bg-white border border-border-beige p-6 rounded-xl shadow-sm space-y-4">
                  <h3 className="text-md font-serif font-bold text-text-charcoal flex items-center gap-1.5 pb-2 border-b border-border-beige">
                    <Shield className="h-4.5 w-4.5 text-brand-olive" />
                    管理員帳號名單
                  </h3>

                  <div className="space-y-3 font-sans">
                    <div className="space-y-2 max-h-52 overflow-y-auto" id="admins-email-list">
                      {settings.adminEmails.map((emailStr) => {
                        const isSelf = currentUser?.email?.toLowerCase() === emailStr;
                        return (
                          <div
                            key={emailStr}
                            className="bg-bg-sand/35 border border-border-beige p-2.5 rounded-xl flex justify-between items-center"
                          >
                            <div className="min-w-0 flex items-center space-x-1.5">
                              <Mail className="h-3.5 w-3.5 text-brand-olive/60 shrink-0" />
                              <span className="text-[11px] text-text-charcoal truncate font-mono select-all">
                                {emailStr}
                              </span>
                              {isSelf && (
                                <span className="text-[9px] bg-brand-olive text-white px-1 rounded scale-90">Me</span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveAdminEmail(emailStr)}
                              className="text-brand-olive/50 hover:text-rose-600 p-1 rounded transition cursor-pointer"
                              title="刪除管理員權限"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Add Admin Email */}
                    <div className="space-y-1.5 pt-2">
                      <input
                        type="email"
                        placeholder="admin@gmail.com"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        className="w-full bg-bg-sand/35 border border-border-beige rounded-xl px-4 py-2 text-xs font-semibold text-text-charcoal"
                      />
                      <button
                        onClick={handleAddAdminEmail}
                        disabled={settingsSaving}
                        className="w-full bg-[#2D2D1E] hover:bg-[#1D1D13] text-white text-xs font-bold py-2 rounded-xl flex items-center justify-center space-x-1 cursor-pointer transition"
                      >
                        <Plus className="h-4 w-4" />
                        <span>設為系統管理員</span>
                      </button>
                      
                      {/* Interactive toggle for testing */}
                      {testAdminSetting && (
                        <button
                          type="button"
                          onClick={testAdminSetting}
                          className="w-full mt-2 text-center text-[10px] text-brand-olive hover:text-brand-olive-dark font-medium hover:underline cursor-pointer"
                        >
                          [測試助手] 快捷切換目前帳號管理員身份
                        </button>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
