import { BarChart3, Camera, GitFork, Home, MessageCircle } from 'lucide-react';
import { type PhoneTab, useSimulator } from './SimulatorContext';

const TABS: { id: PhoneTab; label: string; icon: typeof Home; isPrimary?: boolean }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
  { id: 'scan', label: 'Scan', icon: Camera, isPrimary: true },
  { id: 'whatif', label: 'What if', icon: GitFork },
  { id: 'coach', label: 'Coach', icon: MessageCircle },
];

export function PhoneBottomNav() {
  const { activeTab, setActiveTab, darkMode } = useSimulator();

  return (
    <div
      role="tablist"
      aria-label="GlycoTwin app navigation"
      className={`relative z-20 grid shrink-0 grid-cols-5 items-end border-t px-1 pt-1.5 pb-1 ${
        darkMode
          ? 'border-white/10 bg-[#19201d] text-[#a3b5ad]'
          : 'border-[#14231d]/10 bg-white text-[#52655d]'
      }`}
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const selected = activeTab === tab.id;

        if (tab.isPrimary) {
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-end gap-0.5 pb-0.5 focus-visible:rounded-lg"
            >
              <span
                className={`-mt-4 flex h-10 w-12 items-center justify-center rounded-xl transition-transform duration-150 active:scale-95 ${
                  selected
                    ? 'bg-[#085646] text-white ring-2 ring-[#4ce0a8]/60'
                    : 'bg-[#0b6b58] text-white'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <span
                className={`text-[10.5px] font-medium ${
                  selected
                    ? darkMode
                      ? 'text-[#4ce0a8]'
                      : 'text-[#0b6b58]'
                    : darkMode
                      ? 'text-[#9ab0a7]'
                      : 'text-[#0b6b58]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 transition-colors duration-150 ${
              selected
                ? darkMode
                  ? 'bg-[#203830] text-[#4ce0a8]'
                  : 'bg-[#dff2ea] text-[#0b6b58]'
                : darkMode
                  ? 'hover:bg-white/5'
                  : 'hover:bg-[#f3ece1]/70'
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
            <span className="text-[10.5px] font-medium">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
