import { View } from 'react-native';
import { ALL_BADGES } from './badgeAssets';

type CategoryBadgeIconProps = {
  id: string;
  size: number;
  unlocked: boolean;
};

// badges have their colors baked into the asset, so "grey out" is done by
// fading the whole thing rather than swapping in a flat grey fill
export default function CategoryBadgeIcon({ id, size, unlocked }: CategoryBadgeIconProps) {
  const Badge = ALL_BADGES[id];
  if (!Badge) {
    return null;
  }

  return (
    <View style={{ opacity: unlocked ? 1 : 0.3 }}>
      <Badge width={size} height={size * 1.3} />
    </View>
  );
}
