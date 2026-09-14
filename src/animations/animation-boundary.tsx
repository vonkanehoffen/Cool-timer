import { Component, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type AnimationBoundaryProps = { name: string; children: ReactNode };

/**
 * Catches render and engine-initialization failures from a single animation so
 * a missing or broken rendering engine degrades to a message instead of taking
 * down the timer around it. Remounting it — which the host does by changing its
 * key — clears the error.
 */
export class AnimationBoundary extends Component<
  AnimationBoundaryProps,
  { error: string | null }
> {
  state: { error: string | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }

  render() {
    if (this.state.error === null) {
      return this.props.children;
    }

    return (
      <View style={styles.fallback}>
        <Text accessibilityRole="alert" style={styles.message}>
          {this.props.name} is unavailable on this device.
        </Text>
        <Text style={styles.detail}>{this.state.error}</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', gap: 6, padding: 16 },
  message: { color: '#ffb5b5', textAlign: 'center' },
  detail: { color: '#a4b0c1', fontSize: 12, textAlign: 'center' },
});
