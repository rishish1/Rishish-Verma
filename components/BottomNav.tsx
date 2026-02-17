
import React from 'react';
import { NAV_ITEMS } from '../constants';
import { AppTab } from '../types';

interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  // Only show first 5 items on bottom nav to prevent crowding
  const mobileNavItems = NAV_ITEMS.filter(item => item.id !== AppTab.SETTINGS);

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-gray-100 px-2 pb-safe-area-inset-bottom">
      <nav className="flex items-center justify-around h-16">
        {mobileNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
              activeTab === item.id ? 'text-blue-600' : 'text-gray-400'
            }`}
          >
            <div className={`p-1.5 rounded-xl transition-all ${activeTab === item.id ? 'bg-blue-50' : ''}`}>
              {/* Fix: Cast to React.ReactElement<any> to allow setting 'size' via cloneElement */}
              {React.cloneElement(item.icon as React.ReactElement<any>, { size: 22 })}
            </div>
            <span className="text-[10px] font-black uppercase tracking-tighter mt-0.5">{item.label}</span>
          </button>
        ))}
        <button
          onClick={() => onTabChange(AppTab.SETTINGS)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            activeTab === AppTab.SETTINGS ? 'text-blue-600' : 'text-gray-400'
          }`}
        >
          <div className={`p-1.5 rounded-xl transition-all ${activeTab === AppTab.SETTINGS ? 'bg-blue-50' : ''}`}>
            {/* Fix: Cast to React.ReactElement<any> to allow setting 'size' via cloneElement */}
            {React.cloneElement(NAV_ITEMS.find(n => n.id === AppTab.SETTINGS)!.icon as React.ReactElement<any>, { size: 22 })}
          </div>
          <span className="text-[10px] font-black uppercase tracking-tighter mt-0.5">More</span>
        </button>
      </nav>
    </div>
  );
};

export default BottomNav;
