import { Component, type ReactNode } from 'react';
import { Text } from 'react-native';

export class RenderBoundary extends Component<
  { children: ReactNode },
  { error: string | null }
> {
  state: { error: string | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    return this.state.error ? (
      <Text style={{ color: '#ffb5b5' }} accessibilityRole="alert">
        Renderer unavailable: {this.state.error}
      </Text>
    ) : (
      this.props.children
    );
  }
}
