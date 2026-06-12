import React from "react";
import { Star, ShieldCheck, Clock, MapPin, Award, Leaf, HeartHandshake } from "lucide-react";

interface ShowcaseCardProps {
  key?: string;
  icon: any;
  title: string;
  desc: string;
  tag?: string;
  imgUrl?: string;
}

function FeatureCard({ icon: Icon, title, desc, tag, imgUrl }: ShowcaseCardProps) {
  return (
    <div className="bg-white border border-border-beige rounded-2xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full" id={`feature-card-${title}`}>
      {imgUrl && (
        <div className="h-52 overflow-hidden relative">
          <img src={imgUrl} alt={title} className="w-full h-full object-cover transform hover:scale-102 transition duration-500" referrerPolicy="no-referrer" />
          {tag && (
            <span className="absolute top-4 left-4 bg-brand-olive text-bg-sand text-[9px] font-bold tracking-widest px-3 py-1 rounded-full uppercase">
              {tag}
            </span>
          )}
        </div>
      )}
      <div className="p-7 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-brand-olive/5 text-brand-olive rounded-xl border border-border-beige">
              <Icon className="h-4.5 w-4.5 stroke-[1.5]" />
            </div>
            <h3 className="text-lg font-serif font-bold text-text-charcoal tracking-tight">{title}</h3>
          </div>
          <p className="text-brand-olive/80 text-xs leading-relaxed font-sans font-light">{desc}</p>
        </div>
        <div className="flex items-center text-[10px] text-brand-olive font-bold uppercase tracking-wider gap-1.5 mt-6 pt-4 border-t border-border-beige/50">
          <span>匠心打造</span>
          <Star className="h-3 w-3 fill-brand-olive text-brand-olive" />
        </div>
      </div>
    </div>
  );
}

export default function RestaurantShowcase() {
  const features = [
    {
      icon: Award,
      title: "米其林頂尖三星指標",
      desc: "由米其林星級主廚團隊領軍，融合法式精緻美學與台灣在地野生食材，編織出挑逗味蕾、耳目一新的頂級感官美食盛宴。",
      tag: "頂級榮譽",
      imgUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600"
    },
    {
      icon: Leaf,
      title: "嚴選大自然永續純淨原型",
      desc: "與在地無毒小農、潔淨牧場及每日晨港現捕漁船簽約。確保送上餐桌的每口食材，都富含原生自然生命力的鮮甜與甘美。",
      tag: "純淨友善",
      imgUrl: "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&q=80&w=600"
    },
    {
      icon: HeartHandshake,
      title: "尊榮級一對一桌邊款待",
      desc: "專屬侍酒師全程隨行伴餐，細訴每道佳餚背後的歷史脈絡與產地故事。提供個人化酒水比例與無微不至的頂級貼心服務。",
      tag: "尊榮服務",
      imgUrl: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&q=80&w=600"
    }
  ];

  return (
    <div className="space-y-16 py-4" id="restaurant-showcase">
      {/* Banner Block */}
      <div className="relative rounded-3xl overflow-hidden bg-brand-olive-dark text-slate-100 min-h-[355px] sm:min-h-[440px] flex items-center p-8 sm:p-14 shadow-sm border border-[#444430]" id="hero-banner">
        <div className="absolute inset-0 z-0 opacity-45">
          <img 
            src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=1200" 
            alt="Interior" 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer" 
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-olive-dark/90 via-brand-olive-dark/70 to-transparent" />
        </div>
        <div className="relative z-10 max-w-2xl space-y-6">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-[#5A5A40]/40 border border-[#9A9A70]/50 rounded-full text-[10px] font-bold uppercase tracking-widest text-[#E5E2DA]">
            <span>台北最受矚目法式頂級私廚</span>
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif text-white tracking-tight leading-tight">
            探索餐桌上的 <br className="hidden sm:inline"/>
            <span className="italic font-bold text-amber-100">極致感官交響樂章</span>
          </h1>
          <p className="text-[#E5E2DA] text-xs sm:text-sm leading-relaxed max-w-xl font-light">
            在這裡，我們將料理昇華為可以食用的藝術。優雅極簡的高檔氛圍，伴隨精緻考究的烹製工法，為您的每次相聚鎔鑄一場不可磨滅的靈魂體驗。
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[10px] uppercase tracking-wider font-semibold text-[#E5E2DA]/85 pt-3 border-t border-white/10">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-200" />
              台北市信義區美饌大路 88 號
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-200" />
              午餐 11:30 - 14:30 | 晚餐 17:30 - 21:30
            </span>
          </div>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="space-y-10">
        <div className="text-center max-w-lg mx-auto space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-brand-olive opacity-80">Core Philosophies</span>
          <h2 className="text-3xl font-serif italic text-text-charcoal tracking-tight font-bold">頂級美饌特點</h2>
          <p className="text-xs text-brand-olive/60 max-w-md mx-auto">精心雕琢餐桌上的每一處細節，只為呈現一生珍藏的感官時光</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
          {features.map((feat) => (
            <FeatureCard 
              key={feat.title}
              icon={feat.icon}
              title={feat.title}
              desc={feat.desc}
              tag={feat.tag}
              imgUrl={feat.imgUrl}
            />
          ))}
        </div>
      </div>

      {/* Safety Policy Block */}
      <div className="bg-white rounded-3xl p-8 border border-border-beige flex flex-col sm:flex-row items-center gap-6 sm:gap-10 shadow-sm" id="safety-policy">
        <div className="p-4 bg-brand-olive/5 text-brand-olive border border-border-beige rounded-full shrink-0">
          <ShieldCheck className="h-8 w-8 stroke-[1.5]" />
        </div>
        <div className="space-y-1.5 text-center sm:text-left">
          <h4 className="text-lg font-serif font-bold text-text-charcoal">安心用餐與席位承諾</h4>
          <p className="text-xs text-brand-olive/75 leading-relaxed font-sans font-light">
            我們實施每日無死角紫外線深層消毒、過濾循環新風系統。凡進行預訂之客戶，所有時段席位接軌實名制即時容量審查。若因外部不可抗力因素調整營業，我們將提前一對一貼心諮詢協助保留或延期。
          </p>
        </div>
      </div>
    </div>
  );
}
