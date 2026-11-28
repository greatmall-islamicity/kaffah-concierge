import React from 'react';
import { ActiveView } from '../types/concierge';

interface TopBarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onResetConversation: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: 'konsultasi', label: 'Konsultasi' },
  { id: 'tinjau-draf', label: 'Tinjau Draf' },
  { id: 'prinsip', label: 'Prinsip Kaffah' },
  { id: 'panduan', label: 'Standar Adab' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onNavigate,
  onResetConversation,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F7F6F2]/95 backdrop-blur-sm border-b border-[#E5E2DA]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#konsultasi"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('konsultasi');
          }}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#1A1D1B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded"
        >
          Kaffah Concierge
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E645F]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                  isActive
                    ? 'text-[#14532D] border-[#14532D]'
                    : 'text-[#5E645F] border-transparent hover:text-[#1A1D1B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResetConversation}
            className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#0F3F22] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D]"
          >
            Percakapan Baru
          </button>
        </div>
      </div>

      {/* Mobile navigation bar */}
      <nav
        aria-label="Navigasi seluler"
        className="flex md:hidden items-center gap-5 px-4 pb-2.5 overflow-x-auto text-xs font-medium text-[#5E645F]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'text-[#14532D] border-[#14532D]'
                  : 'text-[#5E645F] border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
