import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ActionButton from '@/components/action-button';
import { getArcoreConsent } from '@/lib/consent';
import { getParticipantId } from '@/lib/device';
import {
  createRoom,
  joinRoom as joinRoomRecord,
  markResolved,
  publishCloudAnchor,
  subscribeToRoom,
} from '@/lib/rooms';
import { ROOM_CODE_LENGTH, isValidRoomCode, type Room } from '@/lib/schema';
import { color, font, layout, radius, space } from '@/theme/tokens';
import {
  PivotAr,
  PivotArView,
  type PivotArErrorEvent,
  type TrackingStateChangeEvent,
} from '@pivot-ar';

/**
 * Pantalla de desarrollo de la Etapa 0. No es diseno: es el instrumento de medida
 * de la prueba de campo. Todo lo que sale por pantalla esta aqui porque hace
 * falta para diagnosticar por que un ancla no resuelve.
 */
export default function PocScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [cameraGranted, setCameraGranted] = useState(false);
  const [tracking, setTracking] = useState<TrackingStateChangeEvent>({
    state: 'initializing',
    failureReason: 'none',
    featureMapQuality: 'insufficient',
  });
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [busy, setBusy] = useState<'host' | 'join' | null>(null);
  const [log, setLog] = useState<string[]>([]);

  const unsubscribeRef = useRef<(() => void) | null>(null);

  const append = useCallback((line: string) => {
    const stamp = new Date().toLocaleTimeString();
    setLog((previous) => [`${stamp}  ${line}`, ...previous].slice(0, 12));
  }, []);

  useEffect(() => {
    getParticipantId().then(setParticipantId);
  }, []);

  useEffect(() => {
    // El modulo pasa permissionHandler por defecto, pero pedirlo aqui hace que el
    // fallo sea explicable: sin este permiso la sesion de ARCore muere en silencio.
    if (Platform.OS !== 'android') {
      return;
    }
    PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA).then((result) => {
      const granted = result === PermissionsAndroid.RESULTS.GRANTED;
      setCameraGranted(granted);
      append(granted ? 'Permiso de camara concedido.' : 'Permiso de camara denegado.');
    });
  }, [append]);

  useEffect(() => {
    PivotAr.isSupported().then(({ supported, reason }) => {
      append(supported ? 'ARCore disponible.' : `ARCore no disponible: ${reason}.`);
    });
  }, [append]);

  useEffect(() => () => unsubscribeRef.current?.(), []);

  const watchRoom = useCallback(
    (code: string) => {
      unsubscribeRef.current?.();
      unsubscribeRef.current = subscribeToRoom(code, setRoom);
    },
    []
  );

  const host = async () => {
    if (!participantId) {
      return;
    }

    if (!(await getArcoreConsent())) {
      // El aviso de ARCore es obligatorio antes del primer host, no opcional.
      router.push('/privacy');
      return;
    }

    setBusy('host');
    try {
      const created = await createRoom(participantId);
      setRoom(created);
      watchRoom(created.code);
      append(`Sala ${created.code} creada. Buscando superficie...`);

      const { cloudAnchorId, elapsedMs } = await PivotAr.hostRoom({ ttlDays: 1 });
      await publishCloudAnchor(created.code, cloudAnchorId);
      append(`Ancla hosteada en ${elapsedMs} ms. Codigo ${created.code}.`);
    } catch (error) {
      append(`Fallo al hostear: ${describe(error)}`);
    } finally {
      setBusy(null);
    }
  };

  const join = async () => {
    if (!participantId || !isValidRoomCode(codeInput)) {
      return;
    }

    setBusy('join');
    try {
      const target = await joinRoomRecord(codeInput, participantId, 'Dispositivo de prueba');
      setRoom(target);
      watchRoom(target.code);

      if (!target.cloudAnchorId) {
        append('Sala encontrada, pero el docente todavia no ha anclado.');
        return;
      }

      const { resolved, state, elapsedMs } = await PivotAr.joinRoom(target.cloudAnchorId);
      if (resolved) {
        await markResolved(target.code, participantId);
        append(`Ancla resuelta en ${elapsedMs} ms.`);
      } else {
        append(`Resolve fallido tras ${elapsedMs} ms: ${state}.`);
      }
    } catch (error) {
      append(`Fallo al unirse: ${describe(error)}`);
    } finally {
      setBusy(null);
    }
  };

  const onError = ({ nativeEvent }: { nativeEvent: PivotArErrorEvent }) => {
    append(`[${nativeEvent.code}] ${nativeEvent.message}`);
  };

  const resolvedCount = room
    ? Object.values(room.participants ?? {}).filter((p) => p.resolved).length
    : 0;
  const participantCount = room ? Object.keys(room.participants ?? {}).length : 0;

  return (
    <View style={styles.root}>
      {cameraGranted ? (
        <PivotArView
          style={StyleSheet.absoluteFill}
          planeRenderer
          onTrackingStateChange={({ nativeEvent }) => setTracking(nativeEvent)}
          onAnchorHosted={({ nativeEvent }) => append(`onAnchorHosted ${nativeEvent.cloudAnchorId}`)}
          onAnchorResolved={({ nativeEvent }) =>
            append(`onAnchorResolved ${nativeEvent.cloudAnchorId}`)
          }
          onError={onError}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.noCamera]}>
          <Text style={styles.bodyText}>
            Sin permiso de camara no hay sesion de AR. Concedelo en los ajustes del sistema.
          </Text>
        </View>
      )}

      <View style={[styles.hud, { paddingTop: insets.top + space.md }]}>
        <Text style={styles.hudLine}>
          seguimiento: {tracking.state}
          {tracking.failureReason !== 'none' ? `  (${tracking.failureReason})` : ''}
        </Text>
        <Text
          style={[
            styles.hudLine,
            tracking.featureMapQuality === 'insufficient' && styles.hudWarning,
          ]}>
          mapa: {tracking.featureMapQuality}
          {tracking.featureMapQuality === 'insufficient'
            ? '  — mueve el telefono alrededor del punto'
            : ''}
        </Text>
        {room ? (
          <Text style={styles.hudLine}>
            sala {room.code}  ·  ancla {room.cloudAnchorId ? 'lista' : 'pendiente'}  ·  resueltos{' '}
            {resolvedCount}/{participantCount}
          </Text>
        ) : null}
      </View>

      <View style={[styles.panel, { paddingBottom: insets.bottom + space.screen }]}>
        <View style={styles.logBox}>
          {log.length === 0 ? (
            <Text style={styles.logLine}>Arrancando sesion de AR...</Text>
          ) : (
            log.map((line, index) => (
              <Text key={`${line}-${index}`} style={styles.logLine} numberOfLines={1}>
                {line}
              </Text>
            ))
          )}
        </View>

        <ActionButton
          label="Hostear sala"
          onPress={host}
          loading={busy === 'host'}
          disabled={!cameraGranted || busy !== null}
        />

        <View style={styles.joinRow}>
          <TextInput
            value={codeInput}
            onChangeText={(text) => setCodeInput(text.replace(/\D/g, '').slice(0, ROOM_CODE_LENGTH))}
            placeholder="Codigo"
            placeholderTextColor={color.textBody}
            keyboardType="number-pad"
            maxLength={ROOM_CODE_LENGTH}
            accessibilityLabel="Codigo de sala de seis digitos"
            style={styles.codeInput}
          />
          <ActionButton
            label="Unirse"
            variant="secondary"
            onPress={join}
            loading={busy === 'join'}
            disabled={!cameraGranted || busy !== null || !isValidRoomCode(codeInput)}
            style={styles.joinButton}
          />
        </View>
      </View>
    </View>
  );
}

function describe(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: color.background,
  },
  noCamera: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.screen,
  },
  bodyText: {
    ...font.body,
    color: color.textBody,
    textAlign: 'center',
  },
  hud: {
    paddingHorizontal: space.screen,
    paddingBottom: space.md,
    gap: space.xs,
    backgroundColor: 'rgba(3, 3, 3, 0.72)',
  },
  hudLine: {
    ...font.meta,
    color: color.textBase,
  },
  hudWarning: {
    color: color.primary,
  },
  panel: {
    marginTop: 'auto',
    paddingHorizontal: space.screen,
    paddingTop: space.lg,
    gap: space.md,
    backgroundColor: 'rgba(3, 3, 3, 0.85)',
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  logBox: {
    backgroundColor: color.content,
    borderRadius: radius.card,
    padding: space.md,
    gap: 2,
  },
  logLine: {
    ...font.meta,
    color: color.textBody,
  },
  joinRow: {
    flexDirection: 'row',
    gap: space.md,
  },
  codeInput: {
    flex: 1,
    minHeight: layout.minTouch,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    backgroundColor: color.content,
    borderWidth: 1,
    borderColor: color.separator,
    color: color.textBase,
    ...font.mono,
    letterSpacing: 4,
  },
  joinButton: {
    minWidth: 120,
  },
});
