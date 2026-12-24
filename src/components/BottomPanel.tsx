import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Keyboard, PanResponder, ScrollView, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Glass } from './Glass';
import { Text } from './Text';

interface Props {
  title: string;
  height: number;
  bottomSpace: number;
  openAt?: number;
  onClose: () => void;
  children: ReactNode;
}

export function BottomPanel({
  title,
  height,
  bottomSpace,
  openAt = 0.28,
  onClose,
  children,
}: Props) {
  const { theme } = useTheme();
  const half = height * openAt;
  const snapPoints = [0, half, height];

  const translateY = useRef(new Animated.Value(half)).current;
  const position = useRef(half);
  const [hidden, setHidden] = useState(half);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const snapTo = (value: number) => {
    position.current = value;
    if (value === height) {
      Animated.timing(translateY, { toValue: value, duration: 160, useNativeDriver: true }).start(
        onClose,
      );
      return;
    }
    setHidden(value);
    Animated.spring(translateY, { toValue: value, useNativeDriver: true, bounciness: 0 }).start();
  };

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', ({ endCoordinates }) => {
      setKeyboardHeight(endCoordinates.height);
      snapTo(0);
    });
    const hiddenListener = Keyboard.addListener('keyboardDidHide', () => setKeyboardHeight(0));
    return () => {
      shown.remove();
      hiddenListener.remove();
    };
  }, []);

  const clamp = (value: number) => Math.min(Math.max(value, 0), height);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => translateY.stopAnimation((value) => (position.current = value)),
    onPanResponderMove: (_, { dy }) => translateY.setValue(clamp(position.current + dy)),
    onPanResponderRelease: (_, { dy, vy }) => {
      const projected = clamp(position.current + dy + vy * 120);
      snapTo(
        snapPoints.reduce((best, point) =>
          Math.abs(point - projected) < Math.abs(best - projected) ? point : best,
        ),
      );
    },
  });

  return (
    <Animated.View style={[styles.panel, { height, transform: [{ translateY }] }]}>
      <Glass panel radius={30} style={styles.glass}>
        <View {...panResponder.panHandlers} style={styles.header}>
          <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
          <Text style={styles.title}>{title}</Text>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            { paddingBottom: hidden + bottomSpace + keyboardHeight + 20 },
          ]}
        >
          {children}
        </ScrollView>
      </Glass>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  glass: { flex: 1, borderBottomWidth: 0 },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 6 },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginBottom: 12 },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  content: { paddingHorizontal: 20, gap: 12 },
});
