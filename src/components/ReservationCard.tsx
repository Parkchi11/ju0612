import React, { useState } from "react";
import { Reservation } from "../types";
import { Calendar, Clock, Users, Phone, Mail, User, Notebook, CheckCircle, XCircle, Trash2, ArrowRight } from "lucide-react";

interface ReservationCardProps {
  key?: string;
  reservation: Reservation;
  isAdminView?: boolean;
  onUpdateStatus?: (id: string, newStatus: "confirmed" | "cancelled" | "completed") => Promise<void>;
  onCancelByUser?: (id: string) => Promise<void>;
}

export default function ReservationCard({ reservation, isAdminView = false, onUpdateStatus, onCancelByUser }: ReservationCardProps) {
  const [loading, setLoading] = useState(false);

  const getStatusBadge = (status: Reservation["status"]) => {
    switch (status) {
      case "pending":
        return {
          bg: "bg-amber-50/50 text-amber-700 border-amber-200",
          label: "審核中 (Pending)",
          dot: "bg-amber-500"
        };
      case "confirmed":
        return {
          bg: "bg-brand-olive/5 text-brand-olive border-border-beige",
          label: "已確認 (Confirmed)",
          dot: "bg-brand-olive"
        };
      case "completed":
        return {
          bg: "bg-stone-50 text-stone-600 border-stone-200",
          label: "已成行 (Completed)",
          dot: "bg-stone-500"
        };
      case "cancelled":
        return {
          bg: "bg-stone-50/50 text-stone-400 border-stone-105",
          label: "已取消 (Cancelled)",
          dot: "bg-stone-300"
        };
      default:
        return {
          bg: "bg-stone-50 text-stone-405 border-stone-150",
          label: "未知狀態",
          dot: "bg-stone-300"
        };
    }
  };

  const badge = getStatusBadge(reservation.status);

  const handleAction = async (action: () => Promise<void>) => {
    try {
      setLoading(true);
      await action();
    } catch (err) {
      console.error("更新失敗:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="bg-white border border-border-beige rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
      id={`reservation-card-${reservation.id}`}
    >
      {/* Card Header (Time & Badge) */}
      <div className="bg-bg-sand/20 px-6 py-4 border-b border-border-beige flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center space-x-2 text-brand-olive/60 font-mono text-xs">
          <span>單號:</span>
          <span className="font-semibold text-text-charcoal">{reservation.id.slice(0, 8).toUpperCase()}</span>
        </div>
        <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${badge.bg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
          <span>{badge.label}</span>
        </span>
      </div>

      {/* Card Body */}
      <div className="p-6 space-y-4">
        {/* Core details (Date, Time, Guests) */}
        <div className="grid grid-cols-3 gap-2 bg-bg-sand/35 p-3.5 rounded-xl border border-border-beige/60 font-sans">
          <div className="text-center">
            <span className="block text-[9px] text-[#5A5A40]/70 uppercase font-bold tracking-widest mb-1">預訂日期</span>
            <span className="flex items-center justify-center text-xs font-semibold text-text-charcoal gap-1">
              <Calendar className="h-3 w-3 text-brand-olive-light" />
              {reservation.date}
            </span>
          </div>
          <div className="text-center border-x border-[#E5E2DA]">
            <span className="block text-[9px] text-[#5A5A40]/70 uppercase font-bold tracking-widest mb-1">預訂時段</span>
            <span className="flex items-center justify-center text-xs font-bold text-text-charcoal gap-1 font-serif">
              <Clock className="h-3 w-3 text-brand-olive-light" />
              {reservation.time}
            </span>
          </div>
          <div className="text-center">
            <span className="block text-[9px] text-[#5A5A40]/70 uppercase font-bold tracking-widest mb-1">用餐人數</span>
            <span className="flex items-center justify-center text-xs font-semibold text-text-charcoal gap-1">
              <Users className="h-3 w-3 text-brand-olive-light" />
              {reservation.guests} 位
            </span>
          </div>
        </div>

        {/* Contact information */}
        <div className="space-y-2 text-xs text-brand-olive/80 font-sans" id="card-contact-section">
          <div className="flex items-center space-x-2">
            <User className="h-3.5 w-3.5 text-brand-olive-light shrink-0" />
            <span className="font-semibold text-[#5A5A40]">{reservation.name}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Phone className="h-3.5 w-3.5 text-brand-olive-light shrink-0" />
            <a href={`tel:${reservation.phone}`} className="hover:text-brand-olive font-mono text-xs text-text-charcoal underline underline-offset-1">{reservation.phone}</a>
          </div>
          <div className="flex items-center space-x-2">
            <Mail className="h-3.5 w-3.5 text-brand-olive-light shrink-0" />
            <span className="truncate text-xs font-mono text-text-charcoal">{reservation.email}</span>
          </div>
          {reservation.notes && (
            <div className="mt-3 pt-3 border-t border-border-beige flex items-start space-x-2 text-xs">
              <Notebook className="h-3.5 w-3.5 text-brand-olive-light shrink-0 mt-0.5" />
              <div className="text-brand-olive/90 bg-bg-sand/35 border border-border-beige/50 p-2.5 rounded-lg w-full leading-relaxed">
                <span className="font-bold block text-[9px] tracking-widest uppercase text-[#5A5A40]/60 mb-1">特別需求與備註：</span>
                <span className="font-serif italic font-light text-text-charcoal/90">{reservation.notes}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons Footer */}
      {(isAdminView || (!isAdminView && (reservation.status === 'pending' || reservation.status === 'confirmed'))) && (
        <div className="px-6 py-4 bg-bg-sand/15 border-t border-border-beige flex justify-end gap-2">
          {loading ? (
            <div className="text-xs text-brand-olive/60 py-1 flex items-center gap-1 font-sans">
              <Clock className="h-3 w-3 animate-spin text-brand-olive" />
              正在更新狀態...
            </div>
          ) : isAdminView ? (
            <>
              {onUpdateStatus && reservation.status === "pending" && (
                <button
                  onClick={() => handleAction(() => onUpdateStatus(reservation.id, "confirmed"))}
                  className="px-3.5 py-1.5 text-[9px] font-bold uppercase tracking-widest bg-brand-olive hover:bg-brand-olive-dark text-white rounded-full transition-colors flex items-center space-x-1 cursor-pointer"
                  id={`confirm-btn-${reservation.id}`}
                >
                  <CheckCircle className="h-3 w-3" />
                  <span>確認訂位</span>
                </button>
              )}

              {onUpdateStatus && reservation.status === "confirmed" && (
                <button
                  onClick={() => handleAction(() => onUpdateStatus(reservation.id, "completed"))}
                  className="px-3.5 py-1.5 text-[9px] font-bold uppercase tracking-widest bg-stone-700 hover:bg-stone-800 text-white rounded-full transition-colors flex items-center space-x-1 cursor-pointer"
                  id={`complete-btn-${reservation.id}`}
                >
                  <CheckCircle className="h-3 w-3" />
                  <span>完成用餐</span>
                </button>
              )}

              {onUpdateStatus && reservation.status !== "cancelled" && reservation.status !== "completed" && (
                <button
                  onClick={() => handleAction(() => onUpdateStatus(reservation.id, "cancelled"))}
                  className="px-3.5 py-1.5 text-[9px] font-bold uppercase tracking-widest border border-rose-250 text-rose-600 hover:bg-rose-50/25 rounded-full transition-colors flex items-center space-x-1 cursor-pointer"
                  id={`cancel-btn-${reservation.id}`}
                >
                  <XCircle className="h-3 w-3" />
                  <span>取消訂位</span>
                </button>
              )}
            </>
          ) : (
            // User view cancellation
            onCancelByUser && (reservation.status === "pending" || reservation.status === "confirmed") && (
              <button
                onClick={() => {
                  if (confirm(`您確定要取消在 [ ${reservation.date} ${reservation.time} ] 的預約嗎？`)) {
                    handleAction(() => onCancelByUser(reservation.id));
                  }
                }}
                className="px-3.5 py-1.5 text-[9px] font-bold uppercase tracking-widest border border-border-beige text-brand-olive/70 hover:bg-[#E2DFC6]/35 rounded-full transition-all flex items-center space-x-1 cursor-pointer"
                id={`user-cancel-btn-${reservation.id}`}
              >
                <XCircle className="h-3.5 w-3.5 text-brand-olive" />
                <span>取消預訂</span>
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
