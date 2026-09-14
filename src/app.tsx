import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import CannonProbe from './prototypes/cannon-probe';
import SkiaProbe from './prototypes/skia-probe';
import ThreeProbe from './prototypes/three-probe';
import { RenderBoundary } from './prototypes/render-boundary';

export default function App() {
  const [playing, setPlaying] = useState(true);
  const [mounted, setMounted] = useState(true);
  const [generation, setGeneration] = useState(0);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.eyebrow}>COOL TIMER / RENDERING LAB</Text>
      <Text style={styles.title}>Two ways to watch time.</Text>
      <Text style={styles.description}>
        Rendering prototypes. The countdown and final animations come next.
      </Text>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setPlaying(!playing)}
          style={styles.button}
        >
          <Text>{playing ? 'Pause motion' : 'Resume motion'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setMounted(!mounted)}
          style={styles.button}
        >
          <Text>{mounted ? 'Unmount renderers' : 'Mount renderers'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setGeneration(generation + 1)}
          style={styles.button}
        >
          <Text>Reset renderers</Text>
        </Pressable>
      </View>
      <Text style={styles.description}>
        {playing ? 'Motion running' : 'Motion paused'} ·{' '}
        {mounted ? 'Renderers mounted' : 'Renderers unmounted'}
      </Text>
      <View style={styles.physicsCard}>
        <Text style={styles.heading}>PHYSICS / CANNON-ES</Text>
        <CannonProbe />
      </View>
      <View style={styles.cards}>
        <View style={styles.card}>
          <Text style={styles.heading}>01 / Skia + Reanimated</Text>
          <Text style={styles.caption}>
            A shared value moves the green circle.
          </Text>
          {mounted ? (
            <RenderBoundary key={`skia-${generation}`}>
              <SkiaProbe playing={playing} />
            </RenderBoundary>
          ) : (
            <Text style={styles.caption}>Skia unmounted</Text>
          )}
        </View>
        <View style={styles.card}>
          <Text style={styles.heading}>02 / Three.js + R3F</Text>
          <Text style={styles.caption}>
            A lit, faceted gemstone rotates in 3D.
          </Text>
          {mounted ? (
            <RenderBoundary key={`three-${generation}`}>
              <ThreeProbe playing={playing} />
            </RenderBoundary>
          ) : (
            <Text style={styles.caption}>3D unmounted</Text>
          )}
        </View>
      </View>
      <StatusBar style="light" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0c1218',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 72,
    paddingBottom: 48,
    gap: 18,
  },
  eyebrow: { color: '#b8ff65', fontSize: 12, letterSpacing: 2 },
  title: {
    color: '#f3f6fc',
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: { color: '#a4b0c1', textAlign: 'center', maxWidth: 500 },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  button: { backgroundColor: '#d5f4b5', padding: 12, borderRadius: 8 },
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
  },
  physicsCard: {
    backgroundColor: '#17212b',
    padding: 16,
    borderRadius: 16,
    width: '100%',
    maxWidth: 644,
    gap: 12,
  },
  card: {
    backgroundColor: '#17212b',
    padding: 16,
    borderRadius: 16,
    width: 312,
    gap: 12,
  },
  heading: { color: '#f3f6fc', fontWeight: '600', fontSize: 18 },
  caption: { color: '#bfc9d6', fontSize: 13 },
});
