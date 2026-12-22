import type {
  AnchorLocallyResult,
  HostRoomOptions,
  HostRoomResult,
  JoinRoomResult,
  LessonState,
  PivotArSupport,
  Transform,
} from './PivotAr.types';

const PivotAr = {
  async isSupported(): Promise<PivotArSupport> {
    return { supported: true };
  },

  async hostRoom(_options: HostRoomOptions): Promise<HostRoomResult> {
    throw new Error('Cloud Anchors are Android-only.');
  },

  async joinRoom(_cloudAnchorId: string): Promise<JoinRoomResult> {
    throw new Error('Cloud Anchors are Android-only.');
  },

  async anchorLocally(): Promise<AnchorLocallyResult> {
    return { elapsedMs: 120 };
  },

  async placeModel(_modelKey: string, _transform: Transform): Promise<void> {
    return;
  },

  syncLessonState(_state: LessonState): void {
    return;
  },

  async reset(): Promise<void> {
    return;
  },
};

export default PivotAr;
