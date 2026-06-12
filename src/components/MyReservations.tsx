import React, { useState, useEffect } from "react";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { Reservation } from "../types";
import { CalendarDays, AlertTriangle, PenTool, Sparkles, Smile } from "lucide-react";
import ReservationCard from "./ReservationCard";

interface MyReservationsProps {
  currentUser: any;
  onGoToBook: () => void;
}

export default function MyReservations({ currentUser, onGoToBook }: MyReservationsProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    const path = "reservations";
    
    // Listen in real-time to the user's own reservations
    const q = query(
      collection(db, path),
      where("userId", "==", currentUser.uid),
      orderBy("createdAt", "desc")
    );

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
        console.error("同步個人預約失敗:", err);
        try {
          handleFirestoreError(err, OperationType.LIST, path);
        } catch (formattedError: any) {
          setErrorMsg("無法取得您的預訂紀錄。可能因為暫時性的通訊異常。");
        }
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  // Handle user cancellation
  const handleCancelReservation = async (id: string) => {
    const path = `reservations/${id}`;
    try {
      const nowString = new Date().toISOString();
      await updateDoc(doc(db, "reservations", id), {
        status: "cancelled",
        updatedAt: nowString
      });
    } catch (err: any) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch (formattedError: any) {
        alert(`取消預約失敗：${formattedError.message || "您不具有管理權限。"}`);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4 animate-in fade-in duration-200" id="personal-bookings-center">
      {/* Title */}
      <div className="text-center sm:text-left">
        <h1 className="text-2xl font-serif italic text-text-charcoal tracking-tight font-bold flex items-center justify-center sm:justify-start gap-2">
          <CalendarDays className="h-5 w-5 text-brand-olive-light" />
          <span>我的專屬預約中心</span>
        </h1>
        <p className="text-xs text-brand-olive/65 mt-1 font-sans font-light">您可在本面板追蹤主廚團隊審核席位的即時狀態。如有取消需求可於下方進行變更。</p>
      </div>

      {loading ? (
        <div className="text-center py-16 bg-white border border-border-beige rounded-xl" id="my-reservations-loading">
          <span className="w-8 h-8 border-3 border-brand-olive border-t-transparent rounded-full animate-spin inline-block mb-3" />
          <p className="text-xs text-brand-olive/60 font-sans">正在取得雲端即時訂位狀態...</p>
        </div>
      ) : errorMsg ? (
        <div className="bg-rose-50 border-l-4 border-rose-500 p-4 rounded-xl flex items-start space-x-2" id="my-reservations-error">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-700 leading-relaxed font-semibold">{errorMsg}</p>
        </div>
      ) : reservations.length === 0 ? (
        <div className="text-center py-16 bg-white border border-border-beige border-dashed rounded-xl p-8 space-y-4 max-w-xl mx-auto" id="my-reservations-empty">
          <div className="bg-bg-sand/40 p-4 rounded-full w-14 h-14 flex items-center justify-center mx-auto text-brand-olive">
            <Smile className="h-8 w-8 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-serif font-bold text-text-charcoal">目前尚無預約紀錄</h4>
            <p className="text-xs text-brand-olive/70 leading-relaxed font-sans font-light">
              您目前還沒有提出過訂位。我們的席次有限，米其林級團隊誠摯邀請您開啟一場非凡的美食感官之旅！
            </p>
          </div>
          <button
            onClick={onGoToBook}
            className="inline-flex items-center space-x-2 bg-brand-olive hover:bg-brand-olive-dark text-white font-bold py-2.5 px-6 rounded-full text-xs font-sans uppercase tracking-widest transition cursor-pointer"
            id="empty-go-book-btn"
          >
            <Sparkles className="h-4 w-4" />
            <span>立即進行首次線上預訂</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="personal-bookings-grid">
          {reservations.map((res) => (
            <ReservationCard
              key={res.id}
              reservation={res}
              isAdminView={false}
              onCancelByUser={handleCancelReservation}
            />
          ))}
        </div>
      )}
    </div>
  );
}
