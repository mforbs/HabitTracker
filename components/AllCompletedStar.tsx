import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/theme';

type AllCompletedStarProps = {
  visible?: boolean;
};

// Gold star shown next to a date's title when every habit that day was
// completed — used on the home page's today view and History's day summary.
// Spacing from the title is the parent titleRow's job (via `gap`).
export default function AllCompletedStar({ visible }: AllCompletedStarProps) {
  if (!visible) {
    return null;
  }
  return <Ionicons name="star" size={18} color={colors.gold} />;
}
