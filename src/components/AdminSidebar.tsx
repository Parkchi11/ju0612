import React from "react";
import { LayoutDashboard, CalendarRange, Clock10, Settings, ShieldAlert, ChevronRight } from "lucide-react";
import { DashboardTab } from "../types";

interface AdminSidebarProps {
  activeTab: DashboardTab;
  setActiveTab: (tab: DashboardTab) => void;
  className?: string;
  onCloseMobile?: () => void;
}

export default function AdminSidebar({ activeTab, setActiveTab, className = "", onCloseMobile }: AdminSidebarProps) {
  const menuItems = [
    {
      id: "dashboard" as DashboardTab,
      label: "營運總覽",
      icon: LayoutDashboard,
      description: "每日預約人數與席位統計分析"
    },
    {
      id: "reservations" as DashboardTab,
      label: "訂位訂單管理",
      icon: CalendarRange,
      description: "即時訂單審核與狀態變更"
    },
    {
      id: "settings" as DashboardTab,
      label: "營業時間與容量設定",
      icon: Settings,
      description: "調整時段容量與客滿規則"
    }
  ];

  const handleSelect = (tabId: DashboardTab) => {
    setActiveTab(tabId);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <div className={`flex flex-col h-full bg-[#2D2D1E] text-bg-sand border-r border-[#444430] ${className}`} id="admin-sidebar">
      {/* Sidebar Header */}
      <div className="p-6 border-b border-[#444430]">
        <div className="flex items-center space-x-3 mb-1">
          <div className="bg-brand-olive/30 border border-border-beige/20 p-2 rounded-lg text-amber-200">
            <ShieldAlert className="h-5 w-5 stroke-[1.5]" />
          </div>
          <div>
            <h2 className="text-md font-serif font-bold text-white tracking-tight">餐廳管理後台</h2>
            <p className="text-xs text-[#E5E2DA]/65">系統管理權限</p>
          </div>
        </div>
      </div>

      {/* Sidebar Menu Items */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto font-sans" id="admin-sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full group flex items-start space-x-3 px-4 py-3.5 rounded-xl text-left transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-brand-olive text-white shadow-sm border border-white/10"
                  : "text-[#E5E2DA]/85 hover:bg-black/15 hover:text-white"
              }`}
              id={`sidebar-${item.id}-btn`}
            >
              <Icon className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${isActive ? "text-amber-100" : "text-[#E5E2DA]/50 group-hover:text-white"}`} />
              <div className="flex-1 min-w-0">
                <span className={`block text-xs font-semibold tracking-wide leading-tight ${isActive ? "text-white" : "text-[#E5E2DA]"}`}>
                  {item.label}
                </span>
                <span className={`block text-[10px] mt-1 leading-normal ${isActive ? "text-bg-sand/90" : "text-[#E5E2DA]/50"}`}>
                  {item.description}
                </span>
              </div>
              <ChevronRight className={`h-3.5 w-3.5 shrink-0 transition-transform mt-1 ${isActive ? "text-amber-100 translate-x-0.5" : "text-[#E5E2DA]/30 opacity-0 group-hover:opacity-100"}`} />
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-[#444430] bg-[#1E1E14]/40 text-[9px] font-mono text-[#E5E2DA]/40 text-center uppercase tracking-widest">
        <span>極致美饌版本 v1.0.0</span>
      </div>
    </div>
  );
}
