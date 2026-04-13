'use client';

import { CATEGORIES } from '@/lib/constants';
import {
  Newspaper, Trophy, Music, Clapperboard, Film, Baby, Compass, Church,
  GraduationCap, Heart, ChefHat, Palette, Tv, ShoppingBag, Plane,
  CloudSun, Briefcase, Laugh, Car, Sparkles, Clock, Atom, LayoutList,
  Users, Mountain, Landmark,
} from 'lucide-react';
import styles from './CategoryFilter.module.css';

const iconMap = {
  Newspaper, Trophy, Music, Clapperboard, Film, Baby, Compass, Church,
  GraduationCap, Heart, ChefHat, Palette, Tv, ShoppingBag, Plane,
  CloudSun, Briefcase, Laugh, Car, Sparkles, Clock, Atom, LayoutList,
  Users, Mountain, Landmark,
};

export default function CategoryFilter({ selected, onChange, counts = {} }) {
  return (
    <div className={styles.wrapper}>
      {/* All option */}
      <button
        className={`${styles.chip} ${!selected ? styles.active : ''}`}
        onClick={() => onChange('')}
      >
        <Tv size={16} />
        <span>All</span>
      </button>

      {/* Category chips */}
      {CATEGORIES.filter((c) => !counts || counts[c.id] > 0 || !Object.keys(counts).length).slice(0, 18).map((cat) => {
        const Icon = iconMap[cat.icon] || Tv;
        const isActive = selected === cat.id;
        const count = counts[cat.id] || 0;

        return (
          <button
            key={cat.id}
            className={`${styles.chip} ${isActive ? styles.active : ''}`}
            onClick={() => onChange(cat.id)}
            style={{ '--chip-color': cat.color }}
            id={`cat-${cat.id}`}
          >
            <Icon size={16} />
            <span>{cat.name}</span>
            {count > 0 && <span className={styles.count}>{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
