import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Keyboard, PanResponder, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Props {
  title: string;
  height: number;
  children: ReactNode;
}

export function BottomPanel({ title, height, children }: Props) {
  const { theme } = useTheme();
  const collapsed = height - 96;
  const half = height * 0.45;
  const snapPoints = [0, half, collapsed];

  const translateY = useRef(new Animated.Value(half)).current;
  const position = useRef(half);
  const [hidden, setHidden] = useState(half);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const snapTo = (value: number) => {
    position.current = value;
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

  const clamp = (value: number) => Math.min(Math.max(value, 0), collapsed);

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
    <Animated.View
      style={[
        styles.panel,
        { height, backgroundColor: theme.colors.panel, transform: [{ translateY }] },
      ]}
    >
      <View {...panResponder.panHandlers} style={styles.header}>
        <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
        <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: hidden + keyboardHeight + 20 }]}
      >
        {children}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12 },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  content: { paddingHorizontal: 20, gap: 12 },
});
