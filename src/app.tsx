import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TimerScreen } from './components';

export default function App() {
  return (
    <SafeAreaProvider>
      <TimerScreen />
    </SafeAreaProvider>
  );
}
