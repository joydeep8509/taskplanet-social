import { memo } from 'react';

const TABS = [
  { id: 'all', label: 'All Post' },
  { id: 'for_you', label: 'For You' },
  { id: 'most_liked', label: 'Most Liked' },
  { id: 'most_commented', label: 'Most Commented' },
  { id: 'most_shared', label: 'Most Shared' },
  { id: 'promotions', label: 'Promotions' },
];

const FilterTabs = memo(function FilterTabs({ activeFilter, onChange }) {
  return (
    <nav className="filter-tabs" aria-label="Feed filters">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`filter-pill ${activeFilter === tab.id ? 'active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
});

export default FilterTabs;
