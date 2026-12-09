import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { portraits } from '@/data/portraits';
import type { PortraitKey } from '@/data/types';
import { colors } from '@/theme';

interface Props {
  portrait?: PortraitKey;
  uri?: string | null;
  name: string;
  size?: number;
  online?: boolean;
}

export function Avatar({ portrait, uri, name, size = 48, online }: Props) {
  const [failed, setFailed] = useState(false);
  const source = uri && !failed ? { uri } : portrait ? portraits[portrait] : null;
  const initials = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  return (
    <View style={{ width: size, height: size }} accessible accessibilityLabel={`${name}${online ? ', online (demo status)' : ''}`}>
      {source ? (
        <Image source={source} style={[styles.img, { width: size, height: size, borderRadius: size / 2 }]} contentFit="cover" onError={() => setFailed(true)} />
      ) : (
        <View style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}>
          <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initials}</Text>
        </View>
      )}
      {online !== undefined ? (
        <View style={[styles.dot, { width: size * 0.28, height: size * 0.28, borderRadius: size, backgroundColor: online ? colors.online : '#A8A2B5' }]} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  img: { backgroundColor: colors.lavender },
  fallback: { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  initials: { color: colors.white, fontWeight: '800' },
  dot: { position: 'absolute', right: 0, bottom: 0, borderWidth: 2, borderColor: colors.white },
});
