import React from 'react';
import { BookOpen, Dumbbell, Languages, User } from 'lucide-react';

export type AppTab = 'learn' | 'practice' | 'phrases' | 'profile';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { id: 'learn', label: 'Learn', Icon: BookOpen },
  { id: 'practice', label: 'Practice', Icon: Dumbbell },
  { id: 'phrases', label: 'Phrases', Icon: Languages },
  { id: 'profile', label: 'Profile', Icon: User },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAV_ITEMS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`nav-item ${activeTab === id ? 'active' : ''}`}
          onClick={() => onSelectTab(id)}
        >
          <Icon size={20} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
};
