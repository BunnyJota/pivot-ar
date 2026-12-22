import { NativeModule, requireNativeModule } from 'expo';

import type {
  AnchorLocallyResult,
  HostRoomOptions,
  HostRoomResult,
  JoinRoomResult,
  LessonState,
  PivotArSupport,
  Transform,
} from './PivotAr.types';

/**
 * Superficie nativa de PivotAR. Toda funcion opera sobre la instancia de
 * `<PivotArView />` actualmente montada: sin vista montada lanzan
 * `view-not-mounted`.
 */
declare class PivotArModule extends NativeModule {
  /** Comprueba ARCore en el dispositivo. Nunca lanza: devuelve el motivo. */
  isSupported(): Promise<PivotArSupport>;

  /**
   * Busca una superficie horizontal, ancla ahi y sube el ancla a la ARCore API.
   * Resuelve con el id que hay que repartir al resto de la clase.
   */
  hostRoom(options: HostRoomOptions): Promise<HostRoomResult>;

  /** Descarga un ancla hosteada y la fija en el espacio local del dispositivo. */
  joinRoom(cloudAnchorId: string): Promise<JoinRoomResult>;

  /**
   * Ancla en una superficie del dispositivo sin subir nada a la nube: el visor
   * individual. No necesita red ni API key y no factura. Lanza `no-surface-found`
   * si no encuentra un plano horizontal en 30 s.
   */
  anchorLocally(): Promise<AnchorLocallyResult>;

  /**
   * Coloca el modelo bajo el ancla activa. `modelKey` es `marker` para el cubo
   * primitivo del PoC, o el nombre de un `.glb` en `android/app/src/main/assets/models`.
   */
  placeModel(modelKey: string, transform: Transform): Promise<void>;

  /**
   * Publica el paso activo de la leccion en la escena.
   * Etapa 0: se almacena pero no altera el render. Se conecta en Etapa 3.
   */
  syncLessonState(state: LessonState): void;

  /** Cancela peticiones en vuelo y suelta anclas. Idempotente. */
  reset(): Promise<void>;
}

export default requireNativeModule<PivotArModule>('PivotAr');
