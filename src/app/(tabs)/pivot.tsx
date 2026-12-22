import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CheckCircle from '@/assets/icons/check-circle.svg';
import InfoCircle from '@/assets/icons/info-circle.svg';
import BrandMark from '@/components/brand-mark';
import PressableScale from '@/components/pressable-scale';
import cardThumb from '@/assets/images/model-placeholder.png';
import { tabBarOverlayClearance } from '@/components/tab-bar';
import { isAndroidEmulator } from '@/lib/device';
import { color, font, layout, motion, radius, space } from '@/theme/tokens';
import {
  PivotAr,
  PivotArView,
  type PivotArMode,
  type PivotArSupport,
  type TrackingStateChangeEvent,
} from '@pivot-ar';

const SHEET_HEIGHT = 280;
const SHEET_PEEK = 48;
const MODEL_SCALE_METERS = 0.3;
const ACTIVE_MODEL_KEY = 'cubo_de_compania';

type Status =
  | { kind: 'checking' }
  | { kind: 'unsupported'; reason: PivotArSupport['reason'] }
  | { kind: 'no-camera' }
  | { kind: 'ready' }
  | { kind: 'anchoring' }
  | { kind: 'anchored' }
  | { kind: 'failed'; message: string };

export default function PivotScreen() {
  const insets = useSafeAreaInsets();
  const { model: preselected, arMode: requestedArMode } = useLocalSearchParams<{
    model?: string;
    arMode?: string;
  }>();
  const reduceMotion = useReducedMotion();

  const [status, setStatus] = useState<Status>({ kind: 'checking' });
  const [tracking, setTracking] = useState<TrackingStateChangeEvent>({
    state: 'initializing',
    failureReason: 'none',
    featureMapQuality: 'insufficient',
  });
  const [showTips, setShowTips] = useState(false);
  const [emulatorPreview, setEmulatorPreview] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(true);
  const [selectedModel, setSelectedModel] = useState(preselected ?? ACTIVE_MODEL_KEY);
  const arMode: PivotArMode = isPivotArMode(requestedArMode) ? requestedArMode : 'surface';

  const collapsed = useSharedValue(0);

  const sheetStyle = useAnimatedStyle(() => ({
    height: withTiming(SHEET_PEEK + (1 - collapsed.value) * (SHEET_HEIGHT - SHEET_PEEK + space.sm), {
      duration: reduceMotion ? 0 : motion.sheet,
      easing: motion.easeSheet,
    }),
  }));

  const toggleSheet = () => {
    const next = collapsed.value === 0 ? 1 : 0;
    collapsed.value = next;
    setSheetOpen(next === 0);
  };

  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      if (isAndroidEmulator()) {
        setEmulatorPreview(true);
        setStatus({ kind: 'ready' });
        return;
      }

      const support = await PivotAr.isSupported();
      if (cancelled) {
        return;
      }
      if (!support.supported) {
        setStatus({ kind: 'unsupported', reason: support.reason });
        return;
      }
      if (Platform.OS === 'android') {
        const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
        if (cancelled) {
          return;
        }
        if (result !== PermissionsAndroid.RESULTS.GRANTED) {
          setStatus({ kind: 'no-camera' });
          return;
        }
      }
      setStatus({ kind: 'ready' });
    };

    start();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => () => void PivotAr.reset().catch(() => undefined), []);

  const place = useCallback(async (modelKey: string) => {
    try {
      setSelectedModel(modelKey);
      if (emulatorPreview) {
        setStatus({ kind: 'anchored' });
        collapsed.value = 1;
        setSheetOpen(false);
        return;
      }
      if (status.kind !== 'anchored') {
        setStatus({ kind: 'anchoring' });
        await PivotAr.anchorLocally();
      }
      await PivotAr.placeModel(modelKey, { scaleToMeters: MODEL_SCALE_METERS });
      setStatus({ kind: 'anchored' });
      collapsed.value = 1;
      setSheetOpen(false);
    } catch (cause) {
      setStatus({
        kind: 'failed',
        message: cause instanceof Error ? cause.message : 'Could not place the model. Try again.',
      });
    }
  }, [status.kind, collapsed, emulatorPreview]);

  const cameraLive =
    !emulatorPreview &&
    status.kind !== 'checking' &&
    status.kind !== 'unsupported' &&
    status.kind !== 'no-camera';

  const menuClearance = tabBarOverlayClearance(insets.bottom);
  const guidanceBottom = (sheetOpen ? SHEET_HEIGHT : SHEET_PEEK) + menuClearance + space.md;

  return (
    <View style={styles.root}>
      {cameraLive ? (
        <PivotArView
          style={StyleSheet.absoluteFill}
          arMode={arMode}
          planeRenderer
          onTrackingStateChange={({ nativeEvent }) => setTracking(nativeEvent)}
          onModelRelocated={() => setStatus({ kind: 'anchored' })}
          onError={({ nativeEvent }) =>
            setStatus({ kind: 'failed', message: nativeEvent.message })
          }
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.stage]}>
          {emulatorPreview ? null : (
            <Text style={styles.blockedText}>{blockedMessage(status)}</Text>
          )}
        </View>
      )}

      <View
        pointerEvents="box-none"
        style={[styles.chrome, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.chromeBtn} accessible={false}>
          <BrandMark width={22} animate={false} />
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="How to get a stable placement"
          accessibilityState={{ expanded: showTips }}
          onPress={() => setShowTips((value) => !value)}
          style={styles.chromeBtn}>
          <InfoCircle width={22} height={22} color={color.white} />
        </PressableScale>
      </View>

      {showTips ? (
        <View style={[styles.tips, { top: insets.top + layout.minTouch + space.lg }]}>
          <Text style={styles.tipsTitle}>Keep the object still</Text>
          <Text style={styles.tipsBody}>
            Point at a textured desk or floor with enough light. Move slowly before placing. A
            blank wall does not give enough reference points.
          </Text>
        </View>
      ) : null}

      {cameraLive || emulatorPreview ? (
        <View
          style={[styles.guidance, { marginBottom: guidanceBottom }]}
          accessibilityLiveRegion="polite">
          <Text style={styles.guidanceText}>
            {emulatorPreview ? emulatorGuidance(status) : guidance(status, tracking, arMode)}
          </Text>
        </View>
      ) : null}

      <Animated.View
        style={[
          styles.sheet,
          sheetStyle,
          { bottom: menuClearance, paddingBottom: space.sm },
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mostrar u ocultar el modelo"
          onPress={toggleSheet}
          style={styles.handleRow}>
          <View style={styles.handle} />
        </Pressable>

        <ScrollView
          style={styles.sheetScroll}
          contentContainerStyle={styles.sheetContent}
          showsVerticalScrollIndicator={false}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Cubo de compañía"
            accessibilityState={{ selected: selectedModel === ACTIVE_MODEL_KEY }}
            onPress={() => place(ACTIVE_MODEL_KEY)}
            style={styles.pickerCard}>
            <Image source={cardThumb} style={styles.pickerThumb} contentFit="cover" />
            <View style={styles.pickerCopy}>
              <Text style={styles.pickerTitle} numberOfLines={2}>
                Cubo de compañía
              </Text>
              <Text style={styles.pickerMeta} numberOfLines={2}>
                Modelo 3D · {moduleSubtitle(arMode)}
              </Text>
            </View>
            {selectedModel === ACTIVE_MODEL_KEY ? (
              <CheckCircle width={24} height={24} color={color.primary} />
            ) : null}
          </PressableScale>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

function isPivotArMode(value: string | undefined): value is PivotArMode {
  return value === 'world' || value === 'surface' || value === 'depth' || value === 'image' || value === 'face' || value === 'merge_cube';
}

function moduleTitle(arMode: PivotArMode): string {
  switch (arMode) {
    case 'world':
      return 'AR sin marcadores';
    case 'surface':
      return 'Superficie real';
    case 'depth':
      return 'Oclusión con Depth API';
    case 'image':
      return 'Marcador QR';
    case 'face':
      return 'Face AR';
    case 'merge_cube':
      return 'Merge Cube';
  }
}

function moduleSubtitle(arMode: PivotArMode): string {
  switch (arMode) {
    case 'world':
      return 'Modo del módulo · Tracking del entorno';
    case 'surface':
      return 'Modo del módulo · Colocación sobre plano';
    case 'depth':
      return 'Modo del módulo · Oclusión por profundidad';
    case 'image':
      return 'Modo del módulo · Tracking QR';
    case 'face':
      return 'Modo del módulo · Tracking facial';
    case 'merge_cube':
      return 'Modo del módulo · Viabilidad del cubo físico';
  }
}

function blockedMessage(status: Status): string {
  if (status.kind === 'no-camera') {
    return 'Camera permission is required for AR. Allow it in system settings and open Pivot again.';
  }
  if (status.kind === 'unsupported') {
    switch (status.reason) {
      case 'arcore-not-installed':
        return 'This phone needs Google Play Services for AR from the Play Store.';
      case 'arcore-needs-update':
        return 'Update Google Play Services for AR from the Play Store to use Pivot.';
      case 'device-not-capable':
        return 'This phone does not support ARCore, so it cannot place objects in the room.';
      case 'platform-not-implemented':
        return 'AR on iOS comes later. Pivot AR works on Android for now.';
      default:
        return 'Could not check whether this phone supports AR.';
    }
  }
  return 'Starting the camera...';
}

function emulatorGuidance(status: Status): string {
  if (status.kind === 'anchored') {
    return 'Model selected. Placement on a real surface needs a physical phone with ARCore.';
  }
  return 'Emulator preview — ARCore is not available here. Use the sheet; place on a physical phone.';
}

function guidance(status: Status, tracking: TrackingStateChangeEvent, arMode: PivotArMode): string {
  if (status.kind === 'failed') {
    return status.message;
  }
  if (status.kind === 'anchoring') {
    return 'Buscando una superficie estable. Apunta a una mesa o al piso y mueve el telefono despacio.';
  }
  if (status.kind === 'anchored') {
    return 'Modelo colocado. Toca dos veces una superficie para cambiarlo de lugar.';
  }
  if (arMode === 'image') {
    return 'Apunta al QR de Pivot completo y manten el telefono quieto hasta que aparezca el modelo.';
  }
  if (arMode === 'face') {
    return 'Mira a la camara frontal con el rostro bien iluminado y manten la cabeza quieta.';
  }
  if (arMode === 'merge_cube') {
    return 'Busca una superficie con textura. La prueba de Merge Cube requiere validar el cubo fisico.';
  }
  if (tracking.state !== 'tracking') {
    switch (tracking.failureReason) {
      case 'insufficient-light':
        return 'Falta luz. Busca una zona mas iluminada antes de colocar el modelo.';
      case 'excessive-motion':
        return 'Te estas moviendo muy rapido. Haz un arco lento con el telefono.';
      case 'insufficient-features':
        return 'La camara necesita mas textura. Apunta a una mesa, piso o pared con detalles.';
      case 'camera-unavailable':
        return 'La camara no esta disponible. Cierra otra app que pueda estar usandola.';
      default:
        return 'Mueve el telefono lentamente para que Pivot reconozca el espacio.';
    }
  }
  if (tracking.featureMapQuality === 'insufficient') {
    return 'Todavia falta mapa visual. Barre la superficie con calma antes de colocar.';
  }
  if (tracking.featureMapQuality === 'sufficient') {
    return 'Espacio reconocido. Puedes colocar, pero mejorara si miras un poco mas alrededor.';
  }
  return 'Tracking fuerte. Elige un modelo y colocalo en una superficie real.';
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: color.background,
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.screen,
    backgroundColor: color.background,
  },
  blockedText: {
    ...font.body,
    color: color.textBody,
    textAlign: 'center',
    maxWidth: 320,
  },
  chrome: {
    position: 'absolute',
    left: space.screen,
    right: space.screen,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  chromeBtn: {
    width: layout.minTouch,
    height: layout.minTouch,
    borderRadius: layout.minTouch / 2,
    backgroundColor: color.subContent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tips: {
    position: 'absolute',
    left: space.screen,
    right: space.screen,
    padding: space.lg,
    borderRadius: radius.card,
    backgroundColor: color.content,
    gap: space.sm,
    zIndex: 2,
  },
  tipsTitle: {
    ...font.cardTitle,
    color: color.textBase,
  },
  tipsBody: {
    ...font.bodySm,
    color: color.textBody,
  },
  guidance: {
    marginTop: 'auto',
    marginHorizontal: space.screen,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.card,
    backgroundColor: 'rgba(3, 3, 3, 0.78)',
  },
  guidanceText: {
    ...font.bodySm,
    color: color.textBase,
    textAlign: 'center',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: color.subContent,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    overflow: 'hidden',
  },
  handleRow: {
    minHeight: SHEET_PEEK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: layout.handleWidth,
    height: layout.handleHeight,
    borderRadius: radius.pill,
    backgroundColor: color.separator,
  },
  sheetContent: {
    paddingHorizontal: space.screen,
    paddingBottom: space.lg,
  },
  sheetScroll: {
    flex: 1,
  },
  pickerCard: {
    minHeight: layout.pickerCardHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.sm,
    borderRadius: radius.card,
    backgroundColor: color.content,
  },
  pickerThumb: {
    width: layout.pickerThumbWidth,
    height: layout.pickerCardHeight - space.sm * 2,
    borderRadius: radius.field,
    backgroundColor: color.subContent,
  },
  pickerCopy: {
    flex: 1,
    gap: space.xs,
  },
  pickerTitle: {
    ...font.cardTitle,
    color: color.white,
  },
  pickerMeta: {
    ...font.meta,
    color: color.textBody,
  },
});
