// The ready-made symbols for a package card (client, 24-12-2026).

import type { FieldOption } from '../Common/CrudPage';

const ICONS: FieldOption[] = [
  { value: '🎁', label: 'Gift' },
  { value: '⚡', label: 'Lightning' },
  { value: '📅', label: 'Calendar' },
  { value: '🔥', label: 'Fire' },
  { value: '🏅', label: 'Medal' },
  { value: '🏆', label: 'Trophy' },
  { value: '👪', label: 'Family' },
  { value: '🧘', label: 'Yoga' },
  { value: '💪', label: 'Strong arm' },
  { value: '🏋️', label: 'Weight lifting' },
  { value: '🤸', label: 'Cartwheel' },
  { value: '🏃', label: 'Running' },
  { value: '🚴', label: 'Cycling' },
  { value: '🏊', label: 'Swimming' },
  { value: '🤰', label: 'Pregnancy' },
  { value: '👶', label: 'Baby' },
  { value: '❤️', label: 'Heart' },
  { value: '🩺', label: 'Stethoscope' },
  { value: '🩹', label: 'Bandage' },
  { value: '🥗', label: 'Salad' },
  { value: '⚖️', label: 'Scales' },
  { value: '💃', label: 'Dancing' },
  { value: '🎵', label: 'Music' },
  { value: '⚽', label: 'Football' },
  { value: '🏏', label: 'Cricket' },
  { value: '🌿', label: 'Leaf' },
  { value: '🌅', label: 'Sunrise' },
  { value: '⭐', label: 'Star' },
  { value: '👤', label: 'One person' },
  { value: '👥', label: 'Two people' },
];

/** The list, plus the package's own icon when it is not one of them. */
export function iconOptions(current?: string | null): FieldOption[] {
  if (!current || ICONS.some((o) => o.value === current)) return ICONS;
  return [{ value: current, label: `Current icon ${current}` }, ...ICONS];
}
