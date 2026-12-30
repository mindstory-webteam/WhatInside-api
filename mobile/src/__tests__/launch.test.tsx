import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useSharedValue } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { scanButtonCenter, tabBarSpace } from '@/components/TabBar';
import { PEN_LENGTH, STROKE_A, TIMES, part, penAt } from '@/features/launch/clock';
import { LaunchAnimation } from '@/features/launch/LaunchAnimation';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, bottom: 34, left: 0, right: 0 } };

function Harness({ ready, onVisible, onDone }: { ready: boolean; onVisible: () => void; onDone: () => void }) {
  const clock = useSharedValue(0);
  return (
    <SafeAreaProvider initialMetrics={metrics}>
      <LaunchAnimation clock={clock} ready={ready} ending="scan" onVisible={onVisible} onDone={onDone} />
    </SafeAreaProvider>
  );
}

describe('launch animation', () => {
  it('eases between two moments and stays inside 0–1', () => {
    expect(part(0, 100, 200)).toBe(0);
    expect(part(300, 100, 200, 'inOut')).toBe(1);
    expect(part(150, 100, 200, 'inOut')).toBeCloseTo(0.5);
  });

  it('moves the leaf along the W from its first to its last point', () => {
    expect(penAt(0)).toEqual({ x: 14, y: 34 });
    expect(penAt(STROKE_A)).toEqual({ x: 43, y: 46 });
    expect(penAt(PEN_LENGTH)).toEqual({ x: 76, y: 24 });
  });

  it('ends on the middle of the Scan button', () => {
    const c = scanButtonCenter(390, 844, 34);
    expect(c.x).toBe(195);
    expect(c.y).toBeGreaterThan(844 - tabBarSpace(34));
    expect(c.y).toBeLessThan(844 - 34);
  });

  it('hides the native splash after its first frame, waits for the session, then finishes', async () => {
    jest.useFakeTimers();
    const onVisible = jest.fn();
    const onDone = jest.fn();
    await render(<Harness ready={false} onVisible={onVisible} onDone={onDone} />);
    await fireEvent(screen.getByTestId('launch-animation'), 'layout',
      { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } } });
    await act(async () => { jest.advanceTimersByTime(100); });
    expect(onVisible).toHaveBeenCalledTimes(1);
    await act(async () => { jest.advanceTimersByTime(TIMES.end * 4); });
    expect(onDone).not.toHaveBeenCalled(); // still signing in: the logo stays

    await screen.rerender(<Harness ready onVisible={onVisible} onDone={onDone} />);
    await act(async () => { jest.advanceTimersByTime(TIMES.end + 2000); });
    expect(onDone).toHaveBeenCalled();
    jest.useRealTimers();
  });
});
