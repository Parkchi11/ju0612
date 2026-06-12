import React, { useState, useEffect } from "react";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { collection, query, where, getDocs, addDoc, doc, getDoc } from "firebase/firestore";
import { Reservation, RestaurantSetting } from "../types";
import { Calendar, Users, Clock, User, Phone, Mail, FileText, CheckCircle2, ChevronRight, AlertTriangle } from "lucide-react";

interface BookingFormProps {
  currentUser: any;
  onSuccess: () => void;
}

// Fallback setting parameters in case settings do not exist in Firestore yet
const DEFAULTS: RestaurantSetting = {
  capacityPerSlot: 15, // Let's say max 15 people can book per time slot
  businessHours: ["11:30", "12:00", "12:30", "13:00", "13:30", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"],
  adminEmails: ["sk48556174@gmail.com"]
};

export default function BookingForm({ currentUser, onSuccess }: BookingFormProps) {
  // Step 1: Form state
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [time, setTime] = useState("");
  const [name, setName] = useState(currentUser?.displayName || "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [notes, setNotes] = useState("");

  // Loading & settings States
  const [loadingHours, setLoadingHours] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [settings, setSettings] = useState<RestaurantSetting>(DEFAULTS);
  const [slotOccupancies, setSlotOccupancies] = useState<Record<string, number>>({});
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [successInfo, setSuccessInfo] = useState<any>(null);
  const [errorText, setErrorText] = useState("");

  // Calculate today based on system date
  const getMinDateString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  // 1. Fetch restaurant settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const refSetting = doc(db, "settings", "restaurant");
        const docSnap = await getDoc(refSetting);
        if (docSnap.exists()) {
          setSettings(docSnap.data() as RestaurantSetting);
        }
      } catch (err) {
        console.warn("使用預設餐廳設定:", err);
      }
    };
    loadSettings();
  }, []);

  // 2. Query Firestore and sum guests for each time slot when the chosen date changes
  useEffect(() => {
    if (!date) return;

    const calculateOccupancies = async () => {
      setLoadingHours(true);
      setErrorText("");
      try {
        const path = "reservations";
        const q = query(
          collection(db, path),
          where("date", "==", date),
          where("status", "in", ["pending", "confirmed", "completed"])
        );
        const querySnapshot = await getDocs(q);

        // Map occupancies
        const occupancies: Record<string, number> = {};
        // Initialize all business hours with 0
        settings.businessHours.forEach(h => {
          occupancies[h] = 0;
        });

        querySnapshot.forEach((doc) => {
          const res = doc.data() as Reservation;
          if (res.time && res.guests) {
            occupancies[res.time] = (occupancies[res.time] || 0) + Number(res.guests);
          }
        });

        setSlotOccupancies(occupancies);
      } catch (err) {
        console.error("查核訂位時段佔用失敗:", err);
        setErrorText("查詢目前訂位容量失敗，請稍後再試。");
      } finally {
        setLoadingHours(false);
      }
    };

    calculateOccupancies();
  }, [date, settings.businessHours]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      setErrorText("請選擇您要預約的日期和時段！");
      return;
    }
    if (!name || !phone || !email) {
      setErrorText("請確實填妥聯絡人姓名、電話及電子郵件！");
      return;
    }

    // Safety validation block: check capacity
    const currentOccupied = slotOccupancies[time] || 0;
    const maxCapacity = settings.capacityPerSlot;
    if (currentOccupied + guests > maxCapacity) {
      setErrorText(`很抱歉，${time} 時段僅剩餘 ${maxCapacity - currentOccupied} 個席位，無法滿足您的 ${guests} 位預約。`);
      return;
    }

    setSubmitLoading(true);
    setErrorText("");

    const pathForCreate = "reservations";
    try {
      const nowString = new Date().toISOString();
      const payload = {
        userId: currentUser?.uid || "unauthed_guest",
        name,
        phone,
        email,
        date,
        time,
        guests: Number(guests),
        status: "pending" as const,
        notes: notes.trim(),
        createdAt: nowString,
        updatedAt: nowString
      };

      const docRef = await addDoc(collection(db, pathForCreate), payload);
      setSuccessInfo({ id: docRef.id, ...payload });
      setBookingSuccess(true);
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.CREATE, pathForCreate);
      } catch (formattedError: any) {
        setErrorText(`訂位失敗：${formattedError.message || "系統拒絕寫入。"}`);
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  if (bookingSuccess && successInfo) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-border-beige rounded-2xl shadow-sm overflow-hidden p-8 sm:p-12 text-center space-y-6 animate-in zoom-in-95 duration-300" id="booking-success-screen">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-brand-olive/5 text-brand-olive border border-border-beige">
          <CheckCircle2 className="h-8 w-8 stroke-[1.5]" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-serif font-bold text-text-charcoal tracking-tight">訂位預約已送出！</h2>
          <p className="text-xs text-brand-olive/75 leading-relaxed font-sans font-light">
            我們已收到您的訂位申請。系統人員正加緊審查中。您可以點選上方「我的預約」查看審核進度。
          </p>
        </div>

        {/* Boarding pass styled details */}
        <div className="bg-bg-sand/50 border border-border-beige rounded-xl p-6 text-left space-y-4 font-sans">
          <div className="flex justify-between items-center text-[10px] text-brand-olive/60 font-mono pb-2 border-b border-dashed border-border-beige">
            <span>訂位編號：{successInfo.id.toUpperCase()}</span>
            <span className="font-bold text-brand-olive">狀態：等待審核</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="block text-[10px] text-brand-olive/50 font-bold uppercase tracking-widest mb-0.5">預約日期</span>
              <span className="text-sm font-semibold text-text-charcoal">{successInfo.date}</span>
            </div>
            <div>
              <span className="block text-[10px] text-brand-olive/50 font-bold uppercase tracking-widest mb-0.5">預約時間</span>
              <span className="text-sm font-semibold text-text-charcoal">{successInfo.time}</span>
            </div>
            <div>
              <span className="block text-[10px] text-brand-olive/50 font-bold uppercase tracking-widest mb-0.5">用餐人數</span>
              <span className="text-sm font-semibold text-text-charcoal">{successInfo.guests} 位賓客</span>
            </div>
            <div>
              <span className="block text-[10px] text-brand-olive/50 font-bold uppercase tracking-widest mb-0.5">聯絡人姓名</span>
              <span className="text-sm font-semibold text-text-charcoal">{successInfo.name}</span>
            </div>
          </div>
          {successInfo.notes && (
            <div className="pt-2 border-t border-border-beige/60">
              <span className="block text-[10px] text-brand-olive/50 font-bold uppercase tracking-widest mb-0.5">特別需求備註：</span>
              <p className="text-xs text-[#5A5A40] italic leading-normal font-serif font-light">{successInfo.notes}</p>
            </div>
          )}
        </div>

        <button
          onClick={onSuccess}
          className="w-full bg-brand-olive hover:bg-brand-olive-dark text-white font-bold py-3.5 px-4 rounded-full text-xs font-sans uppercase tracking-widest shadow-sm transition whitespace-nowrap cursor-pointer"
          id="booking-success-dismiss"
        >
          返回我的訂位紀錄
        </button>
      </div>
    );
  }

  // Calculate available status flags
  const getSlotStatus = (slot: string) => {
    const occupied = slotOccupancies[slot] || 0;
    const capacity = settings.capacityPerSlot;
    const remaining = capacity - occupied;

    if (remaining <= 0) {
      return { label: "已客滿", disabled: true, style: "bg-border-beige/20 border-border-beige/40 text-brand-olive/30 cursor-not-allowed opacity-40" };
    }
    if (remaining < guests) {
      return { label: `不敷 ${guests} 席`, disabled: true, style: "bg-amber-50/20 border-amber-200/30 text-amber-600/80 cursor-not-allowed opacity-60" };
    }
    return { label: `尚餘 ${remaining} 席`, disabled: false, style: "bg-white border-border-beige text-brand-olive/80 hover:border-brand-olive hover:bg-brand-olive/[0.03]" };
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-border-beige rounded-2xl shadow-sm overflow-hidden" id="booking-form-box">
      {/* Banner */}
      <div className="bg-brand-olive px-8 py-6 text-white space-y-1.5 border-b border-border-beige">
        <h2 className="text-2xl font-serif italic font-bold">線上即時訂位服務</h2>
        <p className="text-xs text-bg-sand/80 font-sans font-light tracking-wide">填寫以下資訊，由即時容量系統進行自動化一秒鎖定席位</p>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-6" id="booking-form-element">
        {errorText && (
          <div className="bg-rose-50/50 border-l-4 border-rose-500 p-4 rounded-xl flex items-start space-x-2" id="booking-error-box">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <p className="text-xs text-rose-700 leading-relaxed font-semibold">{errorText}</p>
          </div>
        )}

        {/* Section 1: Choose Date & Guest count */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-brand-olive uppercase tracking-widest flex items-center gap-1.5 font-sans">
              <Calendar className="h-4 w-4 text-brand-olive-light" />
              1. 選擇用餐日期
            </label>
            <input
              type="date"
              required
              min={getMinDateString()}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setTime(""); // Clear clicked time
              }}
              className="w-full bg-bg-sand/40 border border-border-beige rounded-xl py-3 px-4 text-xs font-semibold text-text-charcoal placeholder-brand-olive/40 focus:outline-none focus:border-brand-olive focus:bg-white transition"
              id="booking-input-date"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-brand-olive uppercase tracking-widest flex items-center gap-1.5 font-sans">
              <Users className="h-4 w-4 text-brand-olive-light" />
              2. 選擇用餐人數
            </label>
            <select
              required
              value={guests}
              onChange={(e) => {
                setGuests(Number(e.target.value));
                setTime(""); // Clear selected slot to force re-evaluation
              }}
              className="w-full bg-bg-sand/40 border border-border-beige rounded-xl py-3 px-4 text-xs font-semibold text-text-charcoal focus:outline-none focus:border-brand-olive focus:bg-white transition cursor-pointer"
              id="booking-input-guests"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20].map((num) => (
                <option key={num} value={num}>
                  {num} 位賓客 {num === 2 ? "(最理想時段)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Section 2: Choose available slot with real time calculations */}
        <div className="space-y-3">
          <label className="block text-[10px] font-bold text-brand-olive uppercase tracking-widest flex items-center gap-1.5 font-sans">
            <Clock className="h-4 w-4 text-brand-olive-light" />
            3. 選擇時段（依選取日期與人數即時分析計量）
          </label>

          {!date ? (
            <div className="text-center py-10 bg-bg-sand/20 rounded-2xl border border-dashed border-border-beige text-xs text-brand-olive/50 font-sans font-light" id="no-date-hint">
              請先於上方選取預訂日期，以解鎖席位容量分析
            </div>
          ) : loadingHours ? (
            <div className="text-center py-10 bg-bg-sand/25 rounded-2xl text-xs text-brand-olive/70 flex items-center justify-center gap-2 font-sans" id="slots-loading-box">
              <span className="w-4 h-4 border-2 border-brand-olive border-t-transparent rounded-full animate-spin" />
              正在同步最新容量席次...
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" id="slots-grid-container">
              {settings.businessHours.map((slot) => {
                const status = getSlotStatus(slot);
                const isSelected = time === slot;

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={status.disabled}
                    onClick={() => setTime(slot)}
                    className={`p-3 text-left border rounded-xl transition duration-150 relative ${
                      isSelected
                        ? "bg-brand-olive border-brand-olive text-white shadow-md shadow-brand-olive/10"
                        : status.style
                    }`}
                    id={`slot-btn-${slot}`}
                  >
                    <span className="block text-sm font-bold font-serif">{slot}</span>
                    <span className={`block text-[9px] mt-1 uppercase tracking-wide leading-none ${isSelected ? "text-bg-sand/90" : "text-brand-olive/50"}`}>
                      {status.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 3: Contact Person Details */}
        <div className="space-y-4 pt-6 border-t border-border-beige">
          <h3 className="text-md font-serif font-bold text-text-charcoal flex items-center gap-2 mb-2">
            <User className="h-4.2 w-4.2 text-brand-olive-light" />
            4. 填寫聯絡人資訊與備註
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-brand-olive/80">姓名</label>
              <input
                type="text"
                required
                placeholder="預約人姓名"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-bg-sand/40 border border-border-beige rounded-xl py-2.5 px-3.5 text-xs text-text-charcoal focus:outline-none focus:border-brand-olive focus:bg-white transition"
                id="booking-contact-name"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-brand-olive/80">手機號碼</label>
              <input
                type="tel"
                required
                placeholder="e.g. 0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-bg-sand/40 border border-border-beige rounded-xl py-2.5 px-3.5 text-xs text-text-charcoal focus:outline-none focus:border-brand-olive focus:bg-white transition font-mono"
                id="booking-contact-phone"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-brand-olive/80">電子信箱</label>
            <input
              type="email"
              required
              placeholder="yourname@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-bg-sand/40 border border-border-beige rounded-xl py-2.5 px-3.5 text-xs text-text-charcoal focus:outline-none focus:border-brand-olive focus:bg-white transition font-mono"
              id="booking-contact-email"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-brand-olive/80 flex justify-between">
              <span>特殊需求 / 備註資訊 (選填)</span>
              <span className="text-[10px] text-brand-olive/50">過敏、慶祝驚喜需求等</span>
            </label>
            <textarea
              placeholder="我們竭誠為您打點，若餐時有任何食物過敏、求婚慶生、輪椅通道或特別偏好，歡迎在此填寫。"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={1000}
              className="w-full bg-bg-sand/40 border border-border-beige rounded-xl py-2.5 px-3.5 text-xs text-text-charcoal focus:outline-none focus:border-brand-olive focus:bg-white transition leading-relaxed font-sans font-light"
              id="booking-contact-notes"
            />
          </div>
        </div>

        {/* Commit Reservation and save to firestore */}
        <button
          type="submit"
          disabled={submitLoading || loadingHours || !time}
          className={`w-full py-4 px-6 rounded-full font-bold uppercase tracking-widest text-xs transition flex items-center justify-center space-x-2 cursor-pointer ${
            !time
              ? "bg-[#E5E2DA]/50 text-brand-olive/40 border border-border-beige/40 cursor-not-allowed"
              : "bg-brand-olive hover:bg-brand-olive-dark text-white hover:shadow-md"
          }`}
          id="booking-submit-button"
        >
          {submitLoading ? (
            <div className="flex items-center space-x-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>正在向雲端寫鎖安全席位中...</span>
            </div>
          ) : (
            <>
              <span>{time ? `確認極致預訂 - ${date} ${time} (${guests}位)` : "請先選取上方時段"}</span>
              <ChevronRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
