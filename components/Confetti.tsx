import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';

const COLORS = ['#F44336', '#FF9800', '#FFEB3B', '#4CAF50', '#2196F3', '#9C27B0', '#E91E63'];
const PIECES_PER_SIDE = 14;

type Piece = {
  id: number;
  side: 'left' | 'right';
  color: string;
  width: number;
  height: number;
  driftX: number;
  peakY: number;
  fallTo: number;
  burstDuration: number;
  fallDuration: number;
  spinDuration: number;
  spinDirection: 1 | -1;
};

type ConfettiProps = {
  // increment this to fire a new burst
  trigger: number;
};

export default function Confetti({ trigger }: ConfettiProps) {
  const { width, height } = useWindowDimensions();
  const [pieces, setPieces] = useState<Piece[]>([]);

  useEffect(() => {
    if (trigger === 0) {
      return;
    }

    const next: Piece[] = [];
    (['left', 'right'] as const).forEach((side) => {
      for (let i = 0; i < PIECES_PER_SIDE; i++) {
        next.push({
          id: Math.random(),
          side,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          width: 6 + Math.random() * 5,
          height: 10 + Math.random() * 8,
          driftX: (side === 'left' ? 1 : -1) * (30 + Math.random() * width * 0.55),
          peakY: -(height * 0.3 + Math.random() * height * 0.35),
          fallTo: 150 + Math.random() * 150,
          burstDuration: 450 + Math.random() * 300,
          fallDuration: 900 + Math.random() * 500,
          spinDuration: 450 + Math.random() * 500,
          spinDirection: Math.random() < 0.5 ? 1 : -1,
        });
      }
    });
    setPieces(next);

    const maxDuration = Math.max(...next.map((p) => p.burstDuration + p.fallDuration));
    const timeout = setTimeout(() => setPieces([]), maxDuration + 150);
    return () => clearTimeout(timeout);
  }, [trigger, width, height]);

  if (pieces.length === 0) {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((piece) => (
        <ConfettiPiece key={piece.id} piece={piece} originX={piece.side === 'left' ? 0 : width} />
      ))}
    </View>
  );
}

function ConfettiPiece({ piece, originX }: { piece: Piece; originX: number }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(translateY, {
        toValue: piece.peakY,
        duration: piece.burstDuration,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: piece.fallTo,
        duration: piece.fallDuration,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(translateX, {
      toValue: piece.driftX,
      duration: piece.burstDuration + piece.fallDuration,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: piece.spinDuration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.sequence([
      Animated.delay(piece.burstDuration + piece.fallDuration * 0.6),
      Animated.timing(opacity, {
        toValue: 0,
        duration: piece.fallDuration * 0.4,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: piece.spinDirection > 0 ? ['0deg', '360deg'] : ['360deg', '0deg'],
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: originX,
          width: piece.width,
          height: piece.height,
          backgroundColor: piece.color,
          opacity,
          transform: [{ translateX }, { translateY }, { rotate }],
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    bottom: 0,
    borderRadius: 2,
  },
});
