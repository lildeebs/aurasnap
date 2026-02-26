import React, { useState, useRef, useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { View, ActivityIndicator, StyleSheet, Platform, Text, TouchableOpacity } from 'react-native';
import { SplashScreen } from './src/screens/SplashScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { CaptureChoiceScreen } from './src/screens/CaptureChoiceScreen';
import { CameraScreen } from './src/screens/CameraScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { colors, typography, spacing, radius } from './src/theme/tokens';
import { AppHeaderWithMenu, MenuDrawer } from './src/components/AppHeaderWithMenu';
import { getSession } from './src/services/auth';
import { generateReading } from './src/services/auraReading';
import { addReading } from './src/services/readingsStorage';
import { persistPhotoForReading, ensureStableUriForWeb } from './src/services/readingPhotoStorage';
import type { AuthSession } from './src/services/auth';
import type { Reading } from './src/types/reading';

const ResultScreen =
  Platform.OS === 'web'
    ? require('./src/screens/ResultScreen.web').ResultScreen
    : require('./src/screens/ResultScreen').ResultScreen;

const PHONE_WIDTH = 390;
const PHONE_HEIGHT = 844;

import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import {
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';

type Screen = 'splash' | 'welcome' | 'home' | 'captureChoice' | 'camera' | 'result' | 'history';

type AppState = {
  screen: Screen;
  session: AuthSession | null;
  currentReading: Reading | null;
  resultLoading: boolean;
  resultError: string | null;
  /** When on result screen, Done goes back here (history = opened from past readings) */
  returnToScreen: 'captureChoice' | 'history';
};

const LOADING_PHRASES = [
  'Reading your energy…',
  'Mixing your aura…',
  'Developing your polaroid…',
];

const PHRASE_HOLD_MS = 2000;

function LoadingResultView() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  useEffect(() => {
    if (phraseIndex >= LOADING_PHRASES.length - 1) return;
    const id = setTimeout(() => {
      setPhraseIndex((i) => Math.min(i + 1, LOADING_PHRASES.length - 1));
    }, PHRASE_HOLD_MS);
    return () => clearTimeout(id);
  }, [phraseIndex]);
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={colors.orbShadow} />
      <Text style={styles.loadingResultText}>{LOADING_PHRASES[phraseIndex]}</Text>
    </View>
  );
}

function ResultErrorView({ message, onDone }: { message: string; onDone: () => void }) {
  return (
    <View style={[styles.loading, { padding: 24 }]}>
      <Text style={styles.loadingResultText}>Something went wrong.</Text>
      <Text style={styles.errorSubtext}>{message}</Text>
      <TouchableOpacity style={styles.errorButton} onPress={onDone}>
        <Text style={styles.errorButtonText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
}

class ResultErrorBoundary extends React.Component<
  { children: React.ReactNode; onDone: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError = () => ({ hasError: true });
  componentDidCatch() {}
  render() {
    if (this.state.hasError) {
      return (
        <View style={[styles.loading, { padding: 24 }]}>
          <Text style={styles.loadingResultText}>Something went wrong.</Text>
          <Text style={styles.errorSubtext}>Your polaroid couldn't be developed.</Text>
          <TouchableOpacity style={styles.errorButton} onPress={this.props.onDone}>
            <Text style={styles.errorButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  state = { hasError: false, errorMessage: '' };
  static getDerivedStateFromError = () => ({ hasError: true, errorMessage: '' });
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ errorMessage: error?.message ?? String(error) });
    if (typeof console !== 'undefined') console.error('AppErrorBoundary', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <View style={[styles.loading, { flex: 1, backgroundColor: colors.background, padding: 24 }]}>
          <Text style={[styles.loadingResultText, { color: colors.text }]}>Something went wrong.</Text>
          <Text style={styles.errorSubtext}>Please refresh the page.</Text>
          {this.state.errorMessage ? (
            <Text style={[styles.errorSubtext, { marginTop: 12, fontSize: 12 }]} numberOfLines={3}>
              {this.state.errorMessage}
            </Text>
          ) : null}
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>({
    screen: 'splash',
    session: null,
    currentReading: null,
    resultLoading: false,
    resultError: null,
    returnToScreen: 'captureChoice',
  });
  const { screen, session, currentReading, resultLoading, resultError, returnToScreen } = state;

  const submitImageAndGoToResult = useCallback(
    async (imageUri: string) => {
      if (!session?.user) {
        setState((prev) => ({ ...prev, resultError: 'Please sign in first.', screen: 'welcome' }));
        return;
      }
      setState((prev) => ({
        ...prev,
        screen: 'result',
        resultLoading: true,
        resultError: null,
        returnToScreen: 'captureChoice',
      }));
      try {
        // On web, resolve blob URLs to data URLs immediately so they stay valid for the polaroid
        const imageUriStable = await ensureStableUriForWeb(imageUri);
        const result = await generateReading({ imageUri: imageUriStable, userId: session.user.id });
        if ('error' in result) {
          setState((prev) => ({
            ...prev,
            resultLoading: false,
            resultError: result.message,
          }));
          return;
        }
        const reading = result.reading;
        const persistentUri = await persistPhotoForReading(reading.sourceImageRef, reading.id);
        reading.sourceImageRef = persistentUri;
        try {
          await addReading(session.user.id, reading);
        } catch {
          // e.g. AsyncStorage quota on web with large data URL — still show the polaroid
        }
        setState((prev) => ({
          ...prev,
          currentReading: reading,
          resultLoading: false,
          resultError: null,
        }));
      } catch (err) {
        setState((prev) => ({
          ...prev,
          resultLoading: false,
          resultError: 'Something went wrong. Please try again.',
        }));
      }
    },
    [session]
  );

  const goToResultWithReading = useRef((_uri: string) => {});
  useEffect(() => {
    goToResultWithReading.current = (uri: string) => {
      submitImageAndGoToResult(uri);
    };
  }, [submitImageAndGoToResult]);

  // Safety: if we're stuck on "Developing your polaroid..." for too long, show an error
  useEffect(() => {
    if (screen !== 'result' || !resultLoading || currentReading) return;
    const timeout = setTimeout(() => {
      setState((prev) => ({
        ...prev,
        resultLoading: false,
        resultError: 'Taking too long. Please try again.',
      }));
    }, 12000);
    return () => clearTimeout(timeout);
  }, [screen, resultLoading, currentReading]);

  const handleSplashFinish = useCallback(async () => {
    const s = await getSession();
    setState((prev) => ({
      ...prev,
      session: s,
      screen: s ? 'home' : 'welcome',
    }));
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const root = document.getElementById('root');
    if (root) {
      root.style.minHeight = '100vh';
      root.style.width = '100%';
      root.style.display = 'flex';
    }
    document.body.style.minHeight = '100vh';
    document.body.style.width = '100%';
    document.body.style.margin = '0';
    document.body.style.backgroundColor = colors.background;
    const html = document.documentElement;
    html.style.minHeight = '100vh';
    html.style.width = '100%';
  }, []);

  const [fontsLoaded, fontError] = useFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_700Bold,
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const [menuOpen, setMenuOpen] = useState(false);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.orbShadow} />
      </View>
    );
  }

  const resetToHome = () =>
    setState((prev) => ({
      ...prev,
      screen: 'captureChoice',
      currentReading: null,
      resultLoading: false,
      resultError: null,
    }));

  const resetToCaptureChoice = () =>
    setState((prev) => ({
      ...prev,
      screen: 'captureChoice',
      currentReading: null,
      resultLoading: false,
      resultError: null,
    }));

  const goBackFromResult = () =>
    setState((prev) => ({
      ...prev,
      screen: prev.returnToScreen,
      currentReading: null,
      resultLoading: false,
      resultError: null,
    }));

  const menuItems = [
    { label: 'Home', onPress: () => setState((prev) => ({ ...prev, screen: 'home' })) },
    { label: 'Past readings', onPress: () => setState((prev) => ({ ...prev, screen: 'history' })) },
    { label: 'Sign out', onPress: () => setState((prev) => ({ ...prev, screen: 'welcome', session: null })) },
  ];

  const renderHeader = () => {
    if (screen === 'splash' || screen === 'welcome') return null;
    const backMap: Record<string, (() => void) | undefined> = {
      captureChoice: () => setState((prev) => ({ ...prev, screen: 'home' })),
      camera: () => setState((prev) => ({ ...prev, screen: 'captureChoice' })),
      result: goBackFromResult,
      history: () => setState((prev) => ({ ...prev, screen: 'captureChoice' })),
      home: undefined,
    };
    return (
      <AppHeaderWithMenu
        onBack={backMap[screen]}
        backLabel={screen === 'result' ? 'Done' : '← Back'}
        menuItems={menuItems}
        onOpenMenu={Platform.OS === 'web' ? () => setMenuOpen(true) : undefined}
      />
    );
  };

  let appContent: React.ReactNode;

  switch (screen) {
    case 'splash':
      appContent = (
        <View style={styles.root}>
          <StatusBar style="dark" />
          <SplashScreen onFinish={handleSplashFinish} />
        </View>
      );
      break;
    case 'welcome':
      appContent = (
        <View style={styles.root}>
          <StatusBar style="dark" />
          <WelcomeScreen
            onSuccess={(s) =>
              setState((prev) => ({ ...prev, session: s, screen: 'home' }))
            }
          />
        </View>
      );
      break;
    case 'captureChoice':
      appContent = (
        <View style={styles.root}>
          <StatusBar style="dark" />
          {renderHeader()}
          <View style={styles.mainContent}>
            <CaptureChoiceScreen
              onTakeSelfie={() => setState((prev) => ({ ...prev, screen: 'camera' }))}
              onUpload={(uri) => submitImageAndGoToResult(uri)}
              onPastReadings={
                session
                  ? () => setState((prev) => ({ ...prev, screen: 'history' }))
                  : undefined
              }
            />
          </View>
        </View>
      );
      break;
    case 'camera':
      appContent = (
        <View style={styles.root}>
          <StatusBar style="light" />
          {renderHeader()}
          <View style={styles.mainContent}>
            <CameraScreen
              onCapture={(uri) => submitImageAndGoToResult(uri)}
            />
          </View>
        </View>
      );
      break;
    case 'result':
      if (resultError) {
        appContent = (
          <View style={[styles.root, styles.resultRoot]}>
            <StatusBar style="dark" />
            {renderHeader()}
            <View style={styles.mainContent}>
              <ResultErrorView message={resultError} onDone={goBackFromResult} />
            </View>
          </View>
        );
      } else if (resultLoading && !currentReading) {
        appContent = (
          <View style={[styles.root, styles.resultRoot]}>
            <StatusBar style="dark" />
            {renderHeader()}
            <View style={styles.mainContent}>
              <LoadingResultView />
            </View>
          </View>
        );
      } else {
        appContent = (
          <View style={[styles.root, styles.resultRoot, Platform.OS === 'web' && styles.resultRootWeb]}>
            <StatusBar style="dark" />
            {renderHeader()}
            <View style={styles.mainContent}>
              <ResultErrorBoundary onDone={goBackFromResult}>
                <ResultScreen
                  key={currentReading?.id ?? 'result'}
                  photoUri={currentReading?.sourceImageRef ?? undefined}
                  reading={currentReading ?? undefined}
                  onDone={goBackFromResult}
                />
              </ResultErrorBoundary>
            </View>
          </View>
        );
      }
      break;
    case 'history':
      appContent = (
        <View style={styles.root}>
          <StatusBar style="dark" />
          {renderHeader()}
          <View style={styles.mainContent}>
            {session ? (
              <HistoryScreen
                userId={session.user.id}
                onOpenReading={(reading) =>
                  setState((prev) => ({
                    ...prev,
                    currentReading: reading,
                    screen: 'result',
                    resultLoading: false,
                    returnToScreen: 'history',
                  }))
                }
                onBack={() => setState((prev) => ({ ...prev, screen: 'captureChoice' }))}
              />
            ) : null}
          </View>
        </View>
      );
      break;
    default:
      // home
      appContent = (
        <View style={styles.root}>
          <StatusBar style="dark" />
          {renderHeader()}
          <View style={styles.mainContent}>
            <HomeScreen
              onAligned={() =>
                setState((prev) => ({ ...prev, screen: 'captureChoice' }))
              }
            />
          </View>
        </View>
      );
  }

  if (Platform.OS === 'web') {
    return (
      <AppErrorBoundary>
        <View style={styles.webWrap}>
          <View style={styles.phoneFrame}>
            <View style={styles.phoneFrameInner}>
              {appContent}
            </View>
            <MenuDrawer
              visible={menuOpen}
              onClose={() => setMenuOpen(false)}
              menuItems={menuItems}
              style={styles.webDrawer}
            />
          </View>
        </View>
      </AppErrorBoundary>
    );
  }

  return (
    <AppErrorBoundary>
      {appContent}
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  mainContent: { flex: 1 },
  phoneFrameInner: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  webDrawer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  resultRoot: {
    minHeight: Platform.OS === 'web' ? '100%' : undefined,
  },
  resultRootWeb: {
    height: '100%',
    minHeight: 400,
  },
  loading: {
    flex: 1,
    alignSelf: 'stretch',
    minHeight: 300,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingResultText: {
    fontFamily: typography.uiSansLight,
    fontSize: 16,
    color: colors.text,
    opacity: 0.9,
    marginTop: spacing.md,
  },
  errorSubtext: {
    fontFamily: typography.uiSansLight,
    fontSize: 14,
    color: colors.text,
    opacity: 0.85,
    marginTop: 8,
  },
  errorButton: {
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.secondary,
    borderRadius: radius.button,
  },
  errorButtonText: {
    fontFamily: typography.uiSansSemi,
    fontSize: 16,
    color: colors.text,
  },
  webWrap: {
    flex: 1,
    width: '100%',
    // @ts-expect-error RN types don't include vh; used for web
    minHeight: '100vh',
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  phoneFrame: {
    position: 'relative',
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    // @ts-expect-error RN types don't include vh; used for web
    maxHeight: '90vh',
    borderRadius: 40,
    overflow: 'hidden',
    backgroundColor: colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 24,
  },
});
