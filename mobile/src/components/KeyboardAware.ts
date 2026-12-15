import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Platform, TextInput, type HostInstance, type ScrollViewInstance } from 'react-native';

/**
 * Keeps the focused input visible above the on-screen keyboard.
 *
 * Android (edge-to-edge) does not resize the window when the keyboard opens, so a
 * KeyboardAvoidingView alone leaves lower fields — like "Password" on sign-up — hidden.
 * Instead we: (1) add the keyboard height as extra bottom space inside the ScrollView,
 * and (2) scroll the focused field into view whenever it gains focus or the keyboard opens.
 */
type Ctx = { reveal: (input?: HostInstance | null) => void };
const KeyboardScrollContext = createContext<Ctx>({ reveal: () => undefined });

export const KeyboardScrollProvider = KeyboardScrollContext.Provider;
export const useRevealOnFocus = () => useContext(KeyboardScrollContext).reveal;

export function useKeyboardHeight() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setHeight(e.endCoordinates?.height ?? 0));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

/** Use inside a screen that owns a ScrollView. Returns the ref, bottom padding and the context provider. */
export function useKeyboardAwareScroll(extraOffset = 32) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const keyboard = useKeyboardHeight();

  const reveal = useCallback((input?: HostInstance | null) => {
    const target = input ?? (TextInput.State.currentlyFocusedInput?.() ?? null);
    const scroll = scrollRef.current as unknown as {
      scrollResponderScrollNativeHandleToKeyboard?: (n: unknown, offset: number, preventNegative: boolean) => void;
    } | null;
    if (!target || !scroll?.scrollResponderScrollNativeHandleToKeyboard) return;
    // Wait for the keyboard animation / layout before measuring.
    setTimeout(() => {
      try {
        scroll.scrollResponderScrollNativeHandleToKeyboard?.(target, extraOffset, true);
      } catch {
        // measuring can fail if the input unmounted meanwhile — nothing to do
      }
    }, Platform.OS === 'ios' ? 50 : 120);
  }, [extraOffset]);

  // Keyboard just opened (or changed size): bring the focused field into view.
  useEffect(() => {
    if (keyboard > 0) reveal();
  }, [keyboard, reveal]);

  const context = useMemo(() => ({ reveal }), [reveal]);
  return { scrollRef, keyboard, context };
}
