export type BgmTrackId =
  | 'sanctum'
  | 'tavern_hearth'
  | 'starlight_study'
  | 'emerald_meadow'
  | 'elven_glade'
  | 'sakura_shrine'
  | 'crystal_cavern'
  | 'clockwork_observatory'
  | 'academy_lofi'
  | 'boss_sanctum'
  | 'dragon_horizon'
  | 'midnight_cathedral'
  | 'off';

type GrooveStyle = 'swing' | 'bossa' | 'lofi' | 'ballad' | 'waltz';
type LeadVoice = 'flute' | 'felt_piano' | 'nylon' | 'vibes' | 'rhodes' | 'muted_horn';
type CompVoice = 'rhodes' | 'felt_piano' | 'nylon';

interface MelodyNote {
  /** Position inside the bar in beats (0 .. beatsPerBar - 0.25) */
  beat: number;
  /** MIDI note number (e.g. 60 = C4) */
  midi: number;
  /** Duration in beats */
  dur: number;
  /** Relative softness 0.4 .. 1.0 */
  vel?: number;
}

interface BarSpec {
  /** Bass root MIDI note (e.g. 41 = F2) */
  bass: number;
  /** Secondary walking/fifth bass MIDI note for beat 3 */
  bassWalk: number;
  /** Rich jazz chord voicing MIDI notes (low to high) */
  chord: number[];
  /** Composed smooth melody phrases for this bar (with generous rests!) */
  melody: MelodyNote[];
}

interface TrackArrangement {
  bpm: number;
  beatsPerBar: number; // 4 or 3 (waltz)
  swing: number; // 0 for straight/bossa, 0.14..0.24 for smooth jazz swing
  groove: GrooveStyle;
  compVoice: CompVoice;
  leadVoice: LeadVoice;
  reverbWet: number;
  warmthCutoff: number;
  vinylDust: number; // subtle cozy cafe warmth 0..1
  bars: BarSpec[];
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ============================================================================
// 12 ORIGINAL SMOOTH CAFE JAZZ / BOSSA NOVA / LO-FI RPG ARRANGEMENTS
// Inspired by cozy RPG Coffee-Shop Smooth Jazz & Bossa Nova playlists
// ============================================================================
const TRACKS: Record<Exclude<BgmTrackId, 'off'>, TrackArrangement> = {
  // 1. Sanctum Cafe Jazz — Warm RPG Town Coffee Shop (Fmaj9 -> Em7b5 -> A7b9 -> Dm9 -> Gm9 -> C13)
  sanctum: {
    bpm: 76,
    beatsPerBar: 4,
    swing: 0.18,
    groove: 'swing',
    compVoice: 'rhodes',
    leadVoice: 'flute',
    reverbWet: 0.36,
    warmthCutoff: 2900,
    vinylDust: 0.35,
    bars: [
      {
        bass: 41, bassWalk: 48, // F2 -> C3
        chord: [53, 57, 60, 64, 67], // Fmaj9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.2, vel: 0.78 },
          { beat: 2.0, midi: 74, dur: 0.7, vel: 0.72 },
          { beat: 3.0, midi: 76, dur: 1.0, vel: 0.82 },
        ],
      },
      {
        bass: 40, bassWalk: 45, // E2 -> A2
        chord: [52, 55, 58, 62, 64], // Em7b5 -> A7 color
        melody: [
          { beat: 0.5, midi: 74, dur: 1.5, vel: 0.74 },
          { beat: 2.5, midi: 72, dur: 0.7, vel: 0.68 },
          { beat: 3.25, midi: 69, dur: 0.9, vel: 0.7 },
        ],
      },
      {
        bass: 38, bassWalk: 45, // D2 -> A2
        chord: [50, 53, 57, 60, 64], // Dm9
        melody: [
          { beat: 0.0, midi: 69, dur: 1.8, vel: 0.76 },
          { beat: 2.5, midi: 72, dur: 0.8, vel: 0.7 },
          { beat: 3.5, midi: 74, dur: 0.7, vel: 0.72 },
        ],
      },
      {
        bass: 43, bassWalk: 48, // G2 -> C3
        chord: [55, 58, 62, 65, 69], // Gm9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.4, vel: 0.75 },
          { beat: 2.5, midi: 69, dur: 1.2, vel: 0.68 },
        ],
      },
      {
        bass: 46, bassWalk: 45, // Bb2 -> A2
        chord: [58, 62, 65, 69, 72], // Bbmaj9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.0, vel: 0.78 },
          { beat: 2.0, midi: 77, dur: 1.1, vel: 0.82 },
          { beat: 3.5, midi: 76, dur: 0.7, vel: 0.7 },
        ],
      },
      {
        bass: 45, bassWalk: 43, // A2 -> G2
        chord: [57, 60, 64, 67, 71], // Am9
        melody: [
          { beat: 0.0, midi: 74, dur: 1.6, vel: 0.74 },
          { beat: 2.5, midi: 72, dur: 1.2, vel: 0.7 },
        ],
      },
      {
        bass: 43, bassWalk: 41, // G2 -> F2
        chord: [55, 58, 62, 65, 69], // Gm9
        melody: [
          { beat: 0.5, midi: 69, dur: 0.9, vel: 0.7 },
          { beat: 1.5, midi: 72, dur: 1.0, vel: 0.74 },
          { beat: 3.0, midi: 70, dur: 0.9, vel: 0.68 },
        ],
      },
      {
        bass: 48, bassWalk: 43, // C3 -> G2
        chord: [52, 58, 62, 64, 69], // C13
        melody: [
          { beat: 0.5, midi: 69, dur: 2.0, vel: 0.72 },
        ],
      },
    ],
  },

  // 2. Hearth Bossa Nova — Classic Brazilian Coffee-Shop Bossa Nova Guitar & Rhodes
  tavern_hearth: {
    bpm: 84,
    beatsPerBar: 4,
    swing: 0.03,
    groove: 'bossa',
    compVoice: 'nylon',
    leadVoice: 'nylon',
    reverbWet: 0.32,
    warmthCutoff: 3100,
    vinylDust: 0.25,
    bars: [
      {
        bass: 48, bassWalk: 43, // C3 -> G2
        chord: [52, 55, 59, 62, 64], // Cmaj9
        melody: [
          { beat: 0.5, midi: 71, dur: 1.0, vel: 0.78 },
          { beat: 1.5, midi: 74, dur: 1.2, vel: 0.8 },
          { beat: 3.0, midi: 72, dur: 0.9, vel: 0.72 },
        ],
      },
      {
        bass: 45, bassWalk: 40, // A2 -> E2
        chord: [55, 57, 61, 64, 67], // A7(9)
        melody: [
          { beat: 0.5, midi: 71, dur: 0.8, vel: 0.74 },
          { beat: 1.5, midi: 69, dur: 1.4, vel: 0.76 },
          { beat: 3.5, midi: 67, dur: 0.6, vel: 0.68 },
        ],
      },
      {
        bass: 50, bassWalk: 45, // D3 -> A2
        chord: [53, 57, 60, 64, 67], // Dm9
        melody: [
          { beat: 0.0, midi: 69, dur: 1.5, vel: 0.76 },
          { beat: 2.0, midi: 72, dur: 0.9, vel: 0.74 },
          { beat: 3.0, midi: 74, dur: 0.9, vel: 0.78 },
        ],
      },
      {
        bass: 43, bassWalk: 38, // G2 -> D2
        chord: [53, 59, 62, 64, 69], // G13
        melody: [
          { beat: 0.5, midi: 76, dur: 1.3, vel: 0.8 },
          { beat: 2.5, midi: 74, dur: 1.2, vel: 0.72 },
        ],
      },
      {
        bass: 40, bassWalk: 47, // E2 -> B2
        chord: [52, 55, 59, 62, 66], // Em9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.0, vel: 0.76 },
          { beat: 2.0, midi: 71, dur: 1.2, vel: 0.74 },
          { beat: 3.5, midi: 67, dur: 0.7, vel: 0.68 },
        ],
      },
      {
        bass: 45, bassWalk: 43, // A2 -> G2
        chord: [55, 58, 61, 64, 67], // A7b9
        melody: [
          { beat: 0.5, midi: 69, dur: 1.5, vel: 0.74 },
          { beat: 2.5, midi: 67, dur: 1.0, vel: 0.7 },
        ],
      },
      {
        bass: 50, bassWalk: 45, // D3 -> A2
        chord: [53, 57, 60, 64, 67], // Dm9
        melody: [
          { beat: 0.0, midi: 65, dur: 1.1, vel: 0.72 },
          { beat: 1.5, midi: 69, dur: 1.0, vel: 0.75 },
          { beat: 2.5, midi: 72, dur: 1.2, vel: 0.76 },
        ],
      },
      {
        bass: 43, bassWalk: 41, // G2 -> F2
        chord: [53, 58, 62, 64, 67], // G13sus4
        melody: [
          { beat: 0.5, midi: 71, dur: 2.2, vel: 0.72 },
        ],
      },
    ],
  },

  // 3. Starlight Study — Ultra-Calm Felt Upright Piano & Vibraphone Ballad (Eb major)
  starlight_study: {
    bpm: 66,
    beatsPerBar: 4,
    swing: 0.14,
    groove: 'ballad',
    compVoice: 'felt_piano',
    leadVoice: 'felt_piano',
    reverbWet: 0.44,
    warmthCutoff: 2450,
    vinylDust: 0.4,
    bars: [
      {
        bass: 39, bassWalk: 46, // Eb2 -> Bb2
        chord: [51, 55, 58, 62, 65], // Ebmaj9
        melody: [
          { beat: 0.5, midi: 70, dur: 1.6, vel: 0.72 },
          { beat: 2.5, midi: 74, dur: 1.2, vel: 0.75 },
        ],
      },
      {
        bass: 48, bassWalk: 43, // C3 -> G2
        chord: [51, 55, 58, 62, 67], // Cm9
        melody: [
          { beat: 0.5, midi: 75, dur: 1.4, vel: 0.76 },
          { beat: 2.25, midi: 74, dur: 0.8, vel: 0.7 },
          { beat: 3.25, midi: 70, dur: 1.0, vel: 0.68 },
        ],
      },
      {
        bass: 41, bassWalk: 48, // F2 -> C3
        chord: [53, 56, 60, 63, 67], // Fm9
        melody: [
          { beat: 0.0, midi: 72, dur: 1.8, vel: 0.74 },
          { beat: 2.5, midi: 70, dur: 1.1, vel: 0.68 },
        ],
      },
      {
        bass: 46, bassWalk: 41, // Bb2 -> F2
        chord: [53, 56, 60, 62, 67], // Bb13
        melody: [
          { beat: 0.5, midi: 67, dur: 1.3, vel: 0.7 },
          { beat: 2.0, midi: 70, dur: 1.6, vel: 0.72 },
        ],
      },
      {
        bass: 43, bassWalk: 46, // G2 -> Bb2
        chord: [55, 58, 62, 65, 69], // Gm9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.4, vel: 0.75 },
          { beat: 2.5, midi: 77, dur: 1.2, vel: 0.76 },
        ],
      },
      {
        bass: 48, bassWalk: 46, // C3 -> Bb2
        chord: [52, 58, 61, 64, 67], // C7b9
        melody: [
          { beat: 0.5, midi: 75, dur: 1.5, vel: 0.74 },
          { beat: 2.5, midi: 72, dur: 1.3, vel: 0.68 },
        ],
      },
      {
        bass: 41, bassWalk: 44, // F2 -> Ab2
        chord: [53, 56, 60, 63, 67], // Fm9
        melody: [
          { beat: 0.5, midi: 70, dur: 1.2, vel: 0.72 },
          { beat: 2.0, midi: 72, dur: 1.4, vel: 0.74 },
        ],
      },
      {
        bass: 46, bassWalk: 43, // Bb2 -> G2
        chord: [56, 60, 62, 65, 67], // Bb9sus4
        melody: [
          { beat: 0.5, midi: 70, dur: 2.5, vel: 0.7 },
        ],
      },
    ],
  },

  // 4. Emerald Meadow — Sunlit Morning RPG Town Bossa Nova (G major)
  emerald_meadow: {
    bpm: 88,
    beatsPerBar: 4,
    swing: 0.02,
    groove: 'bossa',
    compVoice: 'nylon',
    leadVoice: 'flute',
    reverbWet: 0.34,
    warmthCutoff: 3200,
    vinylDust: 0.2,
    bars: [
      {
        bass: 43, bassWalk: 50, // G2 -> D3
        chord: [55, 59, 62, 66, 69], // Gmaj9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.0, vel: 0.76 },
          { beat: 1.5, midi: 76, dur: 1.0, vel: 0.8 },
          { beat: 3.0, midi: 78, dur: 1.0, vel: 0.82 },
        ],
      },
      {
        bass: 47, bassWalk: 42, // B2 -> F#2
        chord: [54, 59, 62, 66, 69], // Bm7
        melody: [
          { beat: 0.5, midi: 76, dur: 1.4, vel: 0.76 },
          { beat: 2.5, midi: 74, dur: 1.0, vel: 0.72 },
        ],
      },
      {
        bass: 48, bassWalk: 43, // C3 -> G2
        chord: [55, 59, 62, 64, 67], // Cmaj9
        melody: [
          { beat: 0.0, midi: 71, dur: 1.2, vel: 0.74 },
          { beat: 1.5, midi: 74, dur: 1.1, vel: 0.78 },
          { beat: 3.0, midi: 76, dur: 0.9, vel: 0.76 },
        ],
      },
      {
        bass: 50, bassWalk: 45, // D3 -> A2
        chord: [54, 60, 64, 66, 69], // D13
        melody: [
          { beat: 0.5, midi: 74, dur: 1.8, vel: 0.75 },
        ],
      },
      {
        bass: 40, bassWalk: 47, // E2 -> B2
        chord: [52, 55, 59, 62, 66], // Em9
        melody: [
          { beat: 0.5, midi: 76, dur: 1.1, vel: 0.78 },
          { beat: 2.0, midi: 79, dur: 1.2, vel: 0.82 },
          { beat: 3.5, midi: 78, dur: 0.6, vel: 0.72 },
        ],
      },
      {
        bass: 45, bassWalk: 40, // A2 -> E2
        chord: [55, 57, 61, 64, 66], // A13
        melody: [
          { beat: 0.5, midi: 76, dur: 1.4, vel: 0.76 },
          { beat: 2.5, midi: 73, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 45, bassWalk: 43, // A2 -> G2
        chord: [55, 57, 60, 64, 67], // Am9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.0, vel: 0.74 },
          { beat: 2.0, midi: 74, dur: 1.0, vel: 0.76 },
          { beat: 3.0, midi: 76, dur: 0.9, vel: 0.74 },
        ],
      },
      {
        bass: 50, bassWalk: 43, // D3 -> G2
        chord: [55, 60, 62, 64, 69], // D9sus4
        melody: [
          { beat: 0.5, midi: 74, dur: 2.2, vel: 0.74 },
        ],
      },
    ],
  },

  // 5. Elven Glade — Lush Vibraphone & Rhodes Forest Cafe Jazz (D major)
  elven_glade: {
    bpm: 74,
    beatsPerBar: 4,
    swing: 0.16,
    groove: 'swing',
    compVoice: 'rhodes',
    leadVoice: 'vibes',
    reverbWet: 0.42,
    warmthCutoff: 2950,
    vinylDust: 0.3,
    bars: [
      {
        bass: 38, bassWalk: 45, // D2 -> A2
        chord: [50, 54, 57, 61, 64], // Dmaj9
        melody: [
          { beat: 0.5, midi: 73, dur: 1.4, vel: 0.76 },
          { beat: 2.0, midi: 76, dur: 1.2, vel: 0.8 },
          { beat: 3.5, midi: 74, dur: 0.7, vel: 0.7 },
        ],
      },
      {
        bass: 42, bassWalk: 49, // F#2 -> C#3
        chord: [54, 57, 61, 64, 68], // F#m9
        melody: [
          { beat: 0.5, midi: 73, dur: 1.6, vel: 0.74 },
          { beat: 2.5, midi: 71, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 47, bassWalk: 42, // B2 -> F#2
        chord: [54, 57, 59, 61, 66], // Bm9
        melody: [
          { beat: 0.0, midi: 69, dur: 1.5, vel: 0.74 },
          { beat: 2.0, midi: 73, dur: 1.2, vel: 0.76 },
        ],
      },
      {
        bass: 40, bassWalk: 47, // E2 -> B2
        chord: [52, 56, 59, 62, 66], // E9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.4, vel: 0.76 },
          { beat: 2.5, midi: 71, dur: 1.2, vel: 0.7 },
        ],
      },
      {
        bass: 43, bassWalk: 50, // G2 -> D3
        chord: [55, 59, 62, 66, 69], // Gmaj9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.2, vel: 0.78 },
          { beat: 2.0, midi: 78, dur: 1.3, vel: 0.82 },
        ],
      },
      {
        bass: 42, bassWalk: 40, // F#2 -> E2
        chord: [54, 57, 61, 64, 66], // F#m7
        melody: [
          { beat: 0.5, midi: 76, dur: 1.5, vel: 0.74 },
          { beat: 2.5, midi: 73, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 40, bassWalk: 43, // E2 -> G2
        chord: [52, 55, 59, 62, 66], // Em9
        melody: [
          { beat: 0.5, midi: 71, dur: 1.1, vel: 0.72 },
          { beat: 2.0, midi: 74, dur: 1.2, vel: 0.76 },
        ],
      },
      {
        bass: 45, bassWalk: 43, // A2 -> G2
        chord: [55, 59, 61, 64, 66], // A13
        melody: [
          { beat: 0.5, midi: 73, dur: 2.2, vel: 0.72 },
        ],
      },
    ],
  },

  // 6. Academy Lo-Fi — Classic YouTube Study Chillhop Beats & Dusty Rhodes 9ths
  academy_lofi: {
    bpm: 72,
    beatsPerBar: 4,
    swing: 0.2,
    groove: 'lofi',
    compVoice: 'rhodes',
    leadVoice: 'rhodes',
    reverbWet: 0.36,
    warmthCutoff: 2550,
    vinylDust: 0.55,
    bars: [
      {
        bass: 38, bassWalk: 45, // D2 -> A2
        chord: [53, 57, 60, 64, 67], // Dm9
        melody: [
          { beat: 0.75, midi: 72, dur: 0.9, vel: 0.72 },
          { beat: 2.0, midi: 74, dur: 1.1, vel: 0.76 },
          { beat: 3.5, midi: 76, dur: 0.7, vel: 0.74 },
        ],
      },
      {
        bass: 43, bassWalk: 47, // G2 -> B2
        chord: [53, 59, 62, 64, 69], // G13
        melody: [
          { beat: 0.5, midi: 74, dur: 1.5, vel: 0.74 },
          { beat: 2.75, midi: 71, dur: 1.0, vel: 0.68 },
        ],
      },
      {
        bass: 48, bassWalk: 43, // C3 -> G2
        chord: [52, 55, 59, 62, 64], // Cmaj9
        melody: [
          { beat: 0.5, midi: 71, dur: 1.3, vel: 0.76 },
          { beat: 2.25, midi: 72, dur: 0.8, vel: 0.72 },
          { beat: 3.25, midi: 67, dur: 1.0, vel: 0.68 },
        ],
      },
      {
        bass: 45, bassWalk: 43, // A2 -> G2
        chord: [55, 57, 60, 64, 67], // Am9
        melody: [
          { beat: 0.5, midi: 69, dur: 1.8, vel: 0.72 },
        ],
      },
      {
        bass: 41, bassWalk: 45, // F2 -> A2
        chord: [53, 57, 60, 64, 67], // Fmaj9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.1, vel: 0.75 },
          { beat: 2.0, midi: 76, dur: 1.2, vel: 0.78 },
        ],
      },
      {
        bass: 40, bassWalk: 45, // E2 -> A2
        chord: [52, 55, 59, 62, 64], // Em7
        melody: [
          { beat: 0.5, midi: 74, dur: 1.4, vel: 0.74 },
          { beat: 2.5, midi: 71, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 38, bassWalk: 41, // D2 -> F2
        chord: [53, 57, 60, 64, 67], // Dm9
        melody: [
          { beat: 0.5, midi: 69, dur: 1.0, vel: 0.72 },
          { beat: 2.0, midi: 72, dur: 1.3, vel: 0.74 },
        ],
      },
      {
        bass: 43, bassWalk: 40, // G2 -> E2
        chord: [53, 58, 62, 64, 67], // G13sus4
        melody: [
          { beat: 0.5, midi: 71, dur: 2.0, vel: 0.7 },
        ],
      },
    ],
  },

  // 7. Sakura Shrine — Kyoto Alley Smooth Japanese Jazz Piano (Am9 / Fmaj9)
  sakura_shrine: {
    bpm: 75,
    beatsPerBar: 4,
    swing: 0.17,
    groove: 'swing',
    compVoice: 'felt_piano',
    leadVoice: 'felt_piano',
    reverbWet: 0.4,
    warmthCutoff: 2750,
    vinylDust: 0.4,
    bars: [
      {
        bass: 45, bassWalk: 40, // A2 -> E2
        chord: [52, 55, 59, 60, 64], // Am9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.2, vel: 0.76 },
          { beat: 2.0, midi: 71, dur: 0.9, vel: 0.72 },
          { beat: 3.0, midi: 76, dur: 1.1, vel: 0.8 },
        ],
      },
      {
        bass: 41, bassWalk: 48, // F2 -> C3
        chord: [53, 57, 60, 64, 67], // Fmaj9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.6, vel: 0.76 },
          { beat: 2.5, midi: 72, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 38, bassWalk: 45, // D2 -> A2
        chord: [50, 53, 57, 60, 64], // Dm9
        melody: [
          { beat: 0.0, midi: 69, dur: 1.4, vel: 0.74 },
          { beat: 2.0, midi: 72, dur: 1.0, vel: 0.76 },
          { beat: 3.25, midi: 71, dur: 0.9, vel: 0.72 },
        ],
      },
      {
        bass: 40, bassWalk: 47, // E2 -> B2
        chord: [52, 56, 59, 62, 65], // E7b9
        melody: [
          { beat: 0.5, midi: 68, dur: 1.4, vel: 0.72 },
          { beat: 2.5, midi: 71, dur: 1.3, vel: 0.74 },
        ],
      },
      {
        bass: 41, bassWalk: 45, // F2 -> A2
        chord: [53, 57, 60, 64, 67], // Fmaj9
        melody: [
          { beat: 0.5, midi: 76, dur: 1.2, vel: 0.8 },
          { beat: 2.0, midi: 77, dur: 1.0, vel: 0.78 },
          { beat: 3.25, midi: 76, dur: 0.9, vel: 0.72 },
        ],
      },
      {
        bass: 40, bassWalk: 43, // E2 -> G2
        chord: [52, 55, 59, 62, 64], // Em7
        melody: [
          { beat: 0.5, midi: 74, dur: 1.5, vel: 0.74 },
          { beat: 2.5, midi: 71, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 38, bassWalk: 41, // D2 -> F2
        chord: [50, 53, 57, 60, 64], // Dm9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.3, vel: 0.74 },
          { beat: 2.25, midi: 69, dur: 1.2, vel: 0.7 },
        ],
      },
      {
        bass: 40, bassWalk: 45, // E2 -> A2
        chord: [52, 57, 59, 62, 64], // E7sus4
        melody: [
          { beat: 0.5, midi: 71, dur: 2.3, vel: 0.7 },
        ],
      },
    ],
  },

  // 8. Crystal Cavern — Dreamy Rainy Lounge Vibraphone & Rhodes (Bb major)
  crystal_cavern: {
    bpm: 70,
    beatsPerBar: 4,
    swing: 0.14,
    groove: 'ballad',
    compVoice: 'rhodes',
    leadVoice: 'vibes',
    reverbWet: 0.48,
    warmthCutoff: 2850,
    vinylDust: 0.35,
    bars: [
      {
        bass: 46, bassWalk: 41, // Bb2 -> F2
        chord: [53, 58, 62, 65, 69], // Bbmaj9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.5, vel: 0.74 },
          { beat: 2.5, midi: 77, dur: 1.3, vel: 0.78 },
        ],
      },
      {
        bass: 43, bassWalk: 50, // G2 -> D3
        chord: [55, 58, 62, 65, 69], // Gm9
        melody: [
          { beat: 0.5, midi: 79, dur: 1.4, vel: 0.78 },
          { beat: 2.5, midi: 74, dur: 1.2, vel: 0.72 },
        ],
      },
      {
        bass: 39, bassWalk: 46, // Eb2 -> Bb2
        chord: [51, 55, 58, 62, 65], // Ebmaj9
        melody: [
          { beat: 0.0, midi: 74, dur: 1.4, vel: 0.74 },
          { beat: 2.0, midi: 72, dur: 1.0, vel: 0.7 },
          { beat: 3.25, midi: 70, dur: 1.0, vel: 0.68 },
        ],
      },
      {
        bass: 41, bassWalk: 48, // F2 -> C3
        chord: [51, 57, 60, 62, 67], // F13
        melody: [
          { beat: 0.5, midi: 69, dur: 1.8, vel: 0.72 },
        ],
      },
      {
        bass: 38, bassWalk: 45, // D2 -> A2
        chord: [53, 57, 60, 64, 67], // Dm7(9)
        melody: [
          { beat: 0.5, midi: 72, dur: 1.3, vel: 0.75 },
          { beat: 2.25, midi: 76, dur: 1.3, vel: 0.78 },
        ],
      },
      {
        bass: 43, bassWalk: 41, // G2 -> F2
        chord: [53, 56, 59, 62, 65], // G7b9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.5, vel: 0.74 },
          { beat: 2.5, midi: 71, dur: 1.1, vel: 0.68 },
        ],
      },
      {
        bass: 48, bassWalk: 43, // C3 -> G2
        chord: [51, 55, 58, 62, 67], // Cm9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.2, vel: 0.72 },
          { beat: 2.0, midi: 74, dur: 1.3, vel: 0.74 },
        ],
      },
      {
        bass: 41, bassWalk: 43, // F2 -> G2
        chord: [53, 58, 60, 62, 67], // F9sus4
        melody: [
          { beat: 0.5, midi: 72, dur: 2.4, vel: 0.7 },
        ],
      },
    ],
  },

  // 9. Midnight Cathedral — Late-Night Jazz Bar Muted Horn & Smoky Piano (C minor)
  midnight_cathedral: {
    bpm: 66,
    beatsPerBar: 4,
    swing: 0.2,
    groove: 'ballad',
    compVoice: 'rhodes',
    leadVoice: 'muted_horn',
    reverbWet: 0.46,
    warmthCutoff: 2350,
    vinylDust: 0.5,
    bars: [
      {
        bass: 36, bassWalk: 43, // C2 -> G2
        chord: [51, 55, 58, 62, 67], // Cm9
        melody: [
          { beat: 0.5, midi: 67, dur: 1.6, vel: 0.72 },
          { beat: 2.5, midi: 70, dur: 1.2, vel: 0.76 },
        ],
      },
      {
        bass: 41, bassWalk: 48, // F2 -> C3
        chord: [53, 56, 60, 63, 67], // Fm9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.6, vel: 0.78 },
          { beat: 2.5, midi: 70, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 46, bassWalk: 41, // Bb2 -> F2
        chord: [53, 56, 60, 62, 67], // Bb13
        melody: [
          { beat: 0.5, midi: 68, dur: 1.3, vel: 0.72 },
          { beat: 2.25, midi: 67, dur: 1.4, vel: 0.74 },
        ],
      },
      {
        bass: 39, bassWalk: 46, // Eb2 -> Bb2
        chord: [51, 55, 58, 62, 65], // Ebmaj9
        melody: [
          { beat: 0.5, midi: 70, dur: 2.0, vel: 0.75 },
        ],
      },
      {
        bass: 44, bassWalk: 39, // Ab2 -> Eb2
        chord: [51, 55, 56, 60, 63], // Abmaj9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.3, vel: 0.76 },
          { beat: 2.25, midi: 75, dur: 1.3, vel: 0.78 },
        ],
      },
      {
        bass: 38, bassWalk: 44, // D2 -> Ab2
        chord: [50, 53, 56, 60, 63], // Dm7b5
        melody: [
          { beat: 0.5, midi: 74, dur: 1.5, vel: 0.74 },
          { beat: 2.5, midi: 72, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 43, bassWalk: 38, // G2 -> D2
        chord: [53, 56, 59, 62, 65], // G7b9
        melody: [
          { beat: 0.5, midi: 71, dur: 1.4, vel: 0.72 },
          { beat: 2.25, midi: 67, dur: 1.3, vel: 0.7 },
        ],
      },
      {
        bass: 36, bassWalk: 43, // C2 -> G2
        chord: [51, 55, 58, 62, 67], // Cm9
        melody: [
          { beat: 0.5, midi: 67, dur: 2.4, vel: 0.7 },
        ],
      },
    ],
  },

  // 10. Clockwork Observatory — Charming 3/4 Jazz Waltz Cafe Piano & Vibes
  clockwork_observatory: {
    bpm: 86,
    beatsPerBar: 3,
    swing: 0.14,
    groove: 'waltz',
    compVoice: 'felt_piano',
    leadVoice: 'vibes',
    reverbWet: 0.38,
    warmthCutoff: 2950,
    vinylDust: 0.32,
    bars: [
      {
        bass: 45, bassWalk: 40, // A2 -> E2
        chord: [52, 55, 59, 60, 64], // Am9
        melody: [
          { beat: 0.0, midi: 72, dur: 1.4, vel: 0.76 },
          { beat: 2.0, midi: 74, dur: 0.9, vel: 0.72 },
        ],
      },
      {
        bass: 38, bassWalk: 45, // D2 -> A2
        chord: [50, 53, 57, 60, 64], // Dm9
        melody: [
          { beat: 0.0, midi: 76, dur: 1.5, vel: 0.8 },
          { beat: 2.0, midi: 72, dur: 0.9, vel: 0.72 },
        ],
      },
      {
        bass: 43, bassWalk: 38, // G2 -> D2
        chord: [53, 59, 62, 64, 69], // G13
        melody: [
          { beat: 0.0, midi: 74, dur: 1.6, vel: 0.76 },
          { beat: 2.0, midi: 71, dur: 0.9, vel: 0.7 },
        ],
      },
      {
        bass: 48, bassWalk: 43, // C3 -> G2
        chord: [52, 55, 59, 62, 64], // Cmaj9
        melody: [
          { beat: 0.0, midi: 71, dur: 2.2, vel: 0.74 },
        ],
      },
      {
        bass: 41, bassWalk: 48, // F2 -> C3
        chord: [53, 57, 60, 64, 67], // Fmaj9
        melody: [
          { beat: 0.0, midi: 72, dur: 1.3, vel: 0.76 },
          { beat: 1.5, midi: 76, dur: 1.2, vel: 0.78 },
        ],
      },
      {
        bass: 47, bassWalk: 41, // B2 -> F2
        chord: [53, 57, 59, 62, 65], // Bm7b5
        melody: [
          { beat: 0.0, midi: 74, dur: 1.6, vel: 0.74 },
          { beat: 2.0, midi: 72, dur: 0.9, vel: 0.7 },
        ],
      },
      {
        bass: 40, bassWalk: 47, // E2 -> B2
        chord: [52, 56, 59, 62, 65], // E7b9
        melody: [
          { beat: 0.0, midi: 71, dur: 1.5, vel: 0.74 },
          { beat: 2.0, midi: 68, dur: 0.9, vel: 0.7 },
        ],
      },
      {
        bass: 45, bassWalk: 40, // A2 -> E2
        chord: [52, 55, 59, 60, 64], // Am9
        melody: [
          { beat: 0.0, midi: 69, dur: 2.4, vel: 0.72 },
        ],
      },
    ],
  },

  // 11. Arcane Groove Lo-Fi — Smooth Upbeat Funky-Jazz Focus Beat (E minor / D major)
  boss_sanctum: {
    bpm: 90,
    beatsPerBar: 4,
    swing: 0.16,
    groove: 'lofi',
    compVoice: 'rhodes',
    leadVoice: 'rhodes',
    reverbWet: 0.3,
    warmthCutoff: 2800,
    vinylDust: 0.45,
    bars: [
      {
        bass: 40, bassWalk: 47, // E2 -> B2
        chord: [52, 55, 59, 62, 66], // Em9
        melody: [
          { beat: 0.5, midi: 74, dur: 0.8, vel: 0.78 },
          { beat: 1.5, midi: 76, dur: 1.0, vel: 0.82 },
          { beat: 3.0, midi: 74, dur: 0.9, vel: 0.74 },
        ],
      },
      {
        bass: 45, bassWalk: 43, // A2 -> G2
        chord: [55, 57, 61, 64, 66], // A13
        melody: [
          { beat: 0.5, midi: 73, dur: 1.2, vel: 0.76 },
          { beat: 2.0, midi: 71, dur: 0.8, vel: 0.72 },
          { beat: 3.0, midi: 69, dur: 0.9, vel: 0.74 },
        ],
      },
      {
        bass: 38, bassWalk: 45, // D2 -> A2
        chord: [50, 54, 57, 61, 64], // Dmaj9
        melody: [
          { beat: 0.0, midi: 73, dur: 1.4, vel: 0.78 },
          { beat: 2.0, midi: 76, dur: 1.2, vel: 0.8 },
        ],
      },
      {
        bass: 47, bassWalk: 42, // B2 -> F#2
        chord: [54, 57, 59, 61, 66], // Bm9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.3, vel: 0.76 },
          { beat: 2.5, midi: 71, dur: 1.1, vel: 0.72 },
        ],
      },
      {
        bass: 40, bassWalk: 43, // E2 -> G2
        chord: [52, 55, 59, 62, 66], // Em9
        melody: [
          { beat: 0.5, midi: 71, dur: 0.9, vel: 0.74 },
          { beat: 1.5, midi: 74, dur: 1.1, vel: 0.78 },
          { beat: 3.0, midi: 78, dur: 1.0, vel: 0.82 },
        ],
      },
      {
        bass: 45, bassWalk: 40, // A2 -> E2
        chord: [55, 57, 61, 64, 66], // A13
        melody: [
          { beat: 0.5, midi: 76, dur: 1.5, vel: 0.78 },
          { beat: 2.5, midi: 73, dur: 1.0, vel: 0.72 },
        ],
      },
      {
        bass: 42, bassWalk: 49, // F#2 -> C#3
        chord: [54, 57, 61, 64, 66], // F#m7
        melody: [
          { beat: 0.5, midi: 73, dur: 1.1, vel: 0.74 },
          { beat: 2.0, midi: 76, dur: 1.2, vel: 0.76 },
        ],
      },
      {
        bass: 47, bassWalk: 45, // B2 -> A2
        chord: [54, 57, 60, 63, 66], // B7b9
        melody: [
          { beat: 0.5, midi: 75, dur: 1.8, vel: 0.74 },
        ],
      },
    ],
  },

  // 12. Dragon Horizon — Golden Sunset Smooth Jazz Guitar & Rhodes (Ab major)
  dragon_horizon: {
    bpm: 80,
    beatsPerBar: 4,
    swing: 0.16,
    groove: 'swing',
    compVoice: 'rhodes',
    leadVoice: 'nylon',
    reverbWet: 0.38,
    warmthCutoff: 2950,
    vinylDust: 0.3,
    bars: [
      {
        bass: 44, bassWalk: 39, // Ab2 -> Eb2
        chord: [51, 55, 56, 60, 63], // Abmaj9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.2, vel: 0.78 },
          { beat: 2.0, midi: 75, dur: 1.1, vel: 0.8 },
          { beat: 3.5, midi: 77, dur: 0.7, vel: 0.76 },
        ],
      },
      {
        bass: 41, bassWalk: 48, // F2 -> C3
        chord: [53, 56, 60, 63, 67], // Fm9
        melody: [
          { beat: 0.5, midi: 75, dur: 1.5, vel: 0.76 },
          { beat: 2.5, midi: 72, dur: 1.2, vel: 0.72 },
        ],
      },
      {
        bass: 46, bassWalk: 41, // Bb2 -> F2
        chord: [53, 56, 58, 60, 65], // Bbm9
        melody: [
          { beat: 0.0, midi: 70, dur: 1.3, vel: 0.74 },
          { beat: 1.5, midi: 72, dur: 1.0, vel: 0.76 },
          { beat: 3.0, midi: 75, dur: 0.9, vel: 0.78 },
        ],
      },
      {
        bass: 39, bassWalk: 46, // Eb2 -> Bb2
        chord: [51, 55, 58, 60, 65], // Eb13
        melody: [
          { beat: 0.5, midi: 72, dur: 1.8, vel: 0.74 },
        ],
      },
      {
        bass: 48, bassWalk: 43, // C3 -> G2
        chord: [51, 55, 58, 62, 67], // Cm9
        melody: [
          { beat: 0.5, midi: 74, dur: 1.3, vel: 0.76 },
          { beat: 2.25, midi: 79, dur: 1.3, vel: 0.8 },
        ],
      },
      {
        bass: 41, bassWalk: 44, // F2 -> Ab2
        chord: [51, 54, 57, 60, 63], // F7b9
        melody: [
          { beat: 0.5, midi: 77, dur: 1.4, vel: 0.76 },
          { beat: 2.5, midi: 75, dur: 1.1, vel: 0.7 },
        ],
      },
      {
        bass: 46, bassWalk: 44, // Bb2 -> Ab2
        chord: [53, 56, 58, 60, 65], // Bbm9
        melody: [
          { beat: 0.5, midi: 72, dur: 1.1, vel: 0.74 },
          { beat: 2.0, midi: 75, dur: 1.2, vel: 0.76 },
        ],
      },
      {
        bass: 39, bassWalk: 44, // Eb2 -> Ab2
        chord: [53, 56, 58, 60, 65], // Eb9sus4
        melody: [
          { beat: 0.5, midi: 72, dur: 2.3, vel: 0.72 },
        ],
      },
    ],
  },
};

export class LofiBgmEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private busNodes: AudioNode[] = [];

  private reverbIR: AudioBuffer | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private tapeCurve: Float32Array<ArrayBuffer> | null = null;

  private schedulerId: number | null = null;
  private currentTrack: BgmTrackId = 'off';
  private volume = 0.38;
  private running = false;

  // Lookahead transport state
  private nextStepTime = 0;
  private currentStep = 0; // 16th-note subdivisions (4 per beat)
  private currentBar = 0;

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume * 0.44), this.ctx.currentTime, 0.1);
    }
  }

  public isPlaying(): boolean {
    return this.running && this.currentTrack !== 'off';
  }

  public getCurrentTrack(): BgmTrackId {
    return this.currentTrack;
  }

  private createWarmReverbIR(ctx: AudioContext): AudioBuffer {
    const duration = 2.4;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        // Soft early reflections fade-in + lush warm exponential tail
        const env = (i < 420 ? i / 420 : 1) * Math.pow(1 - t, 2.75);
        const white = Math.random() * 2 - 1;
        // Progressive lowpass darkening so reverb sounds like a cozy wooden cafe, not metallic
        const coeff = 0.28 * (1 - t * 0.65);
        lp = lp + coeff * (white - lp);
        data[i] = lp * env * 0.9;
      }
    }
    return buffer;
  }

  private createBrushNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.18) * 0.55;
      }
    }
    return buffer;
  }

  private createSoftTapeCurve(): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const curve = new Float32Array(new ArrayBuffer(samples * 4));
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      // Gentle warm analog saturation (soft tanh)
      curve[i] = Math.tanh(x * 1.45) / Math.tanh(1.45);
    }
    return curve;
  }

  public stop() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.running = false;
    this.currentTrack = 'off';

    const oldMaster = this.masterGain;
    const oldNodes = [...this.busNodes];
    this.masterGain = null;
    this.dryBus = null;
    this.reverbBus = null;
    this.busNodes = [];

    if (oldMaster && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        oldMaster.gain.cancelScheduledValues(now);
        oldMaster.gain.setValueAtTime(Math.max(0.0001, oldMaster.gain.value), now);
        oldMaster.gain.linearRampToValueAtTime(0.0001, now + 0.14);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        for (const n of oldNodes) {
          try {
            if ('stop' in n && typeof (n as AudioScheduledSourceNode).stop === 'function') {
              (n as AudioScheduledSourceNode).stop();
            }
          } catch {
            // ignore
          }
          try {
            n.disconnect();
          } catch {
            // ignore
          }
        }
      }, 170);
    }
  }

  public start(ctx: AudioContext, track: BgmTrackId) {
    if (track === 'off') {
      this.stop();
      return;
    }
    if (this.running && this.currentTrack === track) {
      return;
    }

    this.stop();
    this.ctx = ctx;

    const arr = TRACKS[track];
    if (!arr) return;

    try {
      if (!this.reverbIR) this.reverbIR = this.createWarmReverbIR(ctx);
      if (!this.noiseBuf) this.noiseBuf = this.createBrushNoiseBuffer(ctx);
      if (!this.tapeCurve) this.tapeCurve = this.createSoftTapeCurve();

      // Master studio chain: [dryBus + Convolver Reverb] -> Warm EQ -> Tape Sat -> Compressor -> MasterGain -> Speakers
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(Math.max(0.0001, this.volume * 0.44), ctx.currentTime + 0.9);
      master.connect(ctx.destination);

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 3.2;
      comp.attack.value = 0.015;
      comp.release.value = 0.22;
      comp.connect(master);

      const tapeSat = ctx.createWaveShaper();
      tapeSat.curve = this.tapeCurve;
      tapeSat.oversample = '2x';
      tapeSat.connect(comp);

      // Warm vintage coffee-shop lowpass + gentle bass warmth
      const warmLp = ctx.createBiquadFilter();
      warmLp.type = 'lowpass';
      warmLp.frequency.value = arr.warmthCutoff;
      warmLp.Q.value = 0.55;
      warmLp.connect(tapeSat);

      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.value = 210;
      lowShelf.gain.value = 2.4;
      lowShelf.connect(warmLp);

      const dryBus = ctx.createGain();
      dryBus.gain.value = 1.0;
      dryBus.connect(lowShelf);

      const convolver = ctx.createConvolver();
      convolver.buffer = this.reverbIR;
      const reverbWet = ctx.createGain();
      reverbWet.gain.value = arr.reverbWet;
      const reverbBus = ctx.createGain();
      reverbBus.gain.value = 1.0;
      reverbBus.connect(convolver);
      convolver.connect(reverbWet);
      reverbWet.connect(lowShelf);

      this.masterGain = master;
      this.dryBus = dryBus;
      this.reverbBus = reverbBus;
      this.busNodes = [master, comp, tapeSat, warmLp, lowShelf, dryBus, convolver, reverbWet, reverbBus];

      // Subtle cozy vinyl warmth layer (barely audible cafe record floor)
      if (arr.vinylDust > 0) {
        const vinyl = ctx.createBufferSource();
        vinyl.buffer = this.noiseBuf;
        vinyl.loop = true;
        const vBp = ctx.createBiquadFilter();
        vBp.type = 'bandpass';
        vBp.frequency.value = 1150;
        vBp.Q.value = 0.7;
        const vGain = ctx.createGain();
        vGain.gain.value = 0.008 * arr.vinylDust;
        vinyl.connect(vBp);
        vBp.connect(vGain);
        vGain.connect(master);
        vinyl.start();
        this.busNodes.push(vinyl, vBp, vGain);
      }

      this.currentTrack = track;
      this.running = true;
      this.currentBar = 0;
      this.currentStep = 0;
      this.nextStepTime = ctx.currentTime + 0.08;

      const scheduleAheadSec = 0.16;
      const tickScheduler = () => {
        if (!this.running || !this.ctx || this.ctx.state !== 'running') return;
        // Prevent note bursts if Android WebView or browser tab was suspended and resumed
        if (this.nextStepTime < this.ctx.currentTime - 0.18) {
          this.nextStepTime = this.ctx.currentTime + 0.05;
        }
        const stepDur = 60 / arr.bpm / 4; // 16th-note duration

        while (this.nextStepTime < this.ctx.currentTime + scheduleAheadSec) {
          this.scheduleSubdivision(arr, this.currentBar, this.currentStep, this.nextStepTime, stepDur);

          this.nextStepTime += stepDur;
          this.currentStep += 1;
          const stepsPerBar = arr.beatsPerBar * 4;
          if (this.currentStep >= stepsPerBar) {
            this.currentStep = 0;
            this.currentBar = (this.currentBar + 1) % arr.bars.length;
          }
        }
      };

      tickScheduler();
      this.schedulerId = window.setInterval(tickScheduler, 35);
    } catch {
      // Blocked until user gesture
    }
  }

  private connectWithPan(node: AudioNode, pan: number, revAmount: number) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    let out: AudioNode = node;
    if (typeof this.ctx.createStereoPanner === 'function' && pan !== 0) {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.8, Math.min(0.8, pan));
      node.connect(panner);
      out = panner;
    }
    out.connect(this.dryBus);
    if (revAmount > 0) {
      const revSend = this.ctx.createGain();
      revSend.gain.value = revAmount;
      out.connect(revSend);
      revSend.connect(this.reverbBus);
    }
  }

  private playVelvetPad(chordMidi: number[], time: number, dur: number) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    // Whisper-soft warm cushion on inner chord voices so transitions feel silky and seamless
    const voices = chordMidi.slice(0, 3);
    voices.forEach((midi, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), time);
      osc.detune.setValueAtTime((idx - 1) * 3.5, time);

      const g = this.ctx.createGain();
      const peak = 0.022;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(peak, time + Math.min(0.7, dur * 0.35));
      g.gain.setValueAtTime(peak * 0.85, time + Math.max(0.75, dur * 0.72));
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.45);

      osc.connect(g);
      this.connectWithPan(g, (idx - 1) * 0.25, 0.65);
      osc.start(time);
      osc.stop(time + dur + 0.5);
    });
  }

  private scheduleSubdivision(
    arr: TrackArrangement,
    barIdx: number,
    step: number,
    baseTime: number,
    stepDur: number
  ) {
    const bar = arr.bars[barIdx];
    const beatDur = stepDur * 4;

    // Apply natural jazz swing to off-beat 8th notes (steps 2, 6, 10, 14)
    const isOffEighth = step % 4 === 2;
    const swingOffset = isOffEighth ? stepDur * arr.swing * 2.1 : 0;
    const t = baseTime + swingOffset;

    // 0. SILKY VELVET CUSHION PAD ON BAR START
    if (step === 0) {
      this.playVelvetPad(bar.chord, t, beatDur * arr.beatsPerBar);
    }

    // 1. WARM UPRIGHT ACOUSTIC BASS
    if (arr.groove === 'bossa') {
      // Classic Bossa Nova bass: beat 1 (step 0), dotted-quarter anticipation on step 6, beat 3 (step 8), anticipation step 14
      if (step === 0) this.playUprightBass(bar.bass, t, beatDur * 1.45, 0.92);
      else if (step === 6) this.playUprightBass(bar.bassWalk, t, beatDur * 0.55, 0.65);
      else if (step === 8) this.playUprightBass(bar.bassWalk, t, beatDur * 1.45, 0.85);
      else if (step === 14) this.playUprightBass(bar.bass, t, beatDur * 0.5, 0.62);
    } else if (arr.groove === 'waltz') {
      if (step === 0) this.playUprightBass(bar.bass, t, beatDur * 1.85, 0.9);
      else if (step === 8) this.playUprightBass(bar.bassWalk, t, beatDur * 0.95, 0.72);
    } else if (arr.groove === 'lofi') {
      if (step === 0) this.playUprightBass(bar.bass, t, beatDur * 1.8, 0.94);
      else if (step === 10) this.playUprightBass(bar.bassWalk, t, beatDur * 1.35, 0.78);
    } else {
      // Smooth Swing / Cafe Ballad walking bass
      if (step === 0) this.playUprightBass(bar.bass, t, beatDur * 1.9, 0.9);
      else if (step === 8) this.playUprightBass(bar.bassWalk, t, beatDur * 1.7, 0.8);
      else if (step === 14 && barIdx % 2 === 1) {
        // Gentle chromatic approach note into next bar!
        const nextBar = arr.bars[(barIdx + 1) % arr.bars.length];
        const approach = nextBar.bass > bar.bassWalk ? nextBar.bass - 1 : nextBar.bass + 1;
        this.playUprightBass(approach, t, beatDur * 0.5, 0.6);
      }
    }

    // 2. WARM ROLLED CHORD COMPING (Rhodes / Felt Piano / Nylon Bossa Guitar)
    if (arr.groove === 'bossa') {
      // Classic smooth Bossa Nova comping pattern
      if (step === 0) this.playCompChord(arr.compVoice, bar.chord, t, beatDur * 1.4, 0.82);
      else if (step === 6) this.playCompChord(arr.compVoice, bar.chord, t, beatDur * 0.85, 0.62);
      else if (step === 10) this.playCompChord(arr.compVoice, bar.chord, t, beatDur * 1.1, 0.68);
    } else if (arr.groove === 'waltz') {
      if (step === 0) this.playCompChord(arr.compVoice, bar.chord, t, beatDur * 1.6, 0.8);
      else if (step === 4) this.playCompChord(arr.compVoice, bar.chord.slice(1), t, beatDur * 0.75, 0.52);
      else if (step === 8) this.playCompChord(arr.compVoice, bar.chord.slice(1), t, beatDur * 0.8, 0.48);
    } else if (arr.groove === 'lofi') {
      if (step === 0) this.playCompChord(arr.compVoice, bar.chord, t, beatDur * 2.6, 0.86);
      else if (step === 10) this.playCompChord(arr.compVoice, bar.chord.slice(1), t, beatDur * 1.4, 0.58);
    } else if (arr.groove === 'ballad') {
      if (step === 0) this.playCompChord(arr.compVoice, bar.chord, t, beatDur * 3.4, 0.82);
      else if (step === 10 && barIdx % 2 === 0) {
        this.playCompChord(arr.compVoice, bar.chord.slice(1), t, beatDur * 1.5, 0.48);
      }
    } else {
      // Cafe Swing jazz comping
      if (step === 0) this.playCompChord(arr.compVoice, bar.chord, t, beatDur * 2.1, 0.84);
      else if (step === 10) this.playCompChord(arr.compVoice, bar.chord.slice(1), t, beatDur * 1.35, 0.58);
    }

    // 3. COMPOSED LYRICAL MELODY (with subtle humanization & breathing space)
    for (const note of bar.melody) {
      if (Math.round(note.beat * 4) === step) {
        const humanDelay = (Math.random() - 0.3) * 0.016;
        const vel = (note.vel ?? 0.75) * (0.93 + Math.random() * 0.12);
        this.playLeadNote(arr.leadVoice, note.midi, Math.max(baseTime, t + humanDelay), note.dur * beatDur, vel);
      }
    }

    // 4. WHISPER-SOFT CAFE DRUMS & BRUSHES
    this.scheduleBrushedPercussion(arr.groove, barIdx, step, t);
  }

  // --------------------------------------------------------------------------
  // INSTRUMENT 1: WARM ACOUSTIC UPRIGHT BASS
  // --------------------------------------------------------------------------
  private playUprightBass(midi: number, time: number, dur: number, vel: number) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const freq = midiToFreq(midi);

    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    osc.type = 'triangle';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    sub.frequency.setValueAtTime(freq, time);

    // Subtle acoustic pitch settle on pluck
    osc.frequency.setValueAtTime(freq * 1.008, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.045);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, time);
    lp.frequency.exponentialRampToValueAtTime(195, time + Math.min(0.45, dur * 0.7));
    lp.Q.value = 1.2;

    const gain = this.ctx.createGain();
    const peak = 0.24 * vel;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(peak * 0.45, time + dur * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.08);

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.55;

    osc.connect(lp);
    sub.connect(subGain);
    subGain.connect(lp);
    lp.connect(gain);
    this.connectWithPan(gain, 0, 0.14);

    osc.start(time);
    sub.start(time);
    osc.stop(time + dur + 0.12);
    sub.stop(time + dur + 0.12);
  }

  // --------------------------------------------------------------------------
  // INSTRUMENT 2: WARM ROLLED JAZZ CHORD COMPING (Rhodes / Felt Piano / Nylon)
  // --------------------------------------------------------------------------
  private playCompChord(voice: CompVoice, chordMidi: number[], time: number, dur: number, vel: number) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const strumSpacing = voice === 'nylon' ? 0.024 : 0.032;

    chordMidi.forEach((midi, idx) => {
      const noteTime = time + idx * strumSpacing + Math.random() * 0.006;
      const noteVel = vel * (0.85 + (idx / chordMidi.length) * 0.18) / Math.sqrt(chordMidi.length);
      const stereoPan = -0.26 + (idx / Math.max(1, chordMidi.length - 1)) * 0.52;
      if (voice === 'nylon') {
        this.playNylonNote(midi, noteTime, dur, noteVel * 0.85, false, stereoPan);
      } else if (voice === 'felt_piano') {
        this.playFeltPianoNote(midi, noteTime, dur, noteVel * 0.9, false, stereoPan);
      } else {
        this.playRhodesNote(midi, noteTime, dur, noteVel * 0.92, false, stereoPan);
      }
    });
  }

  private playRhodesNote(midi: number, time: number, dur: number, vel: number, isLead: boolean, pan = 0.1) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const freq = midiToFreq(midi);

    // Warm electric piano body (two softly detuned sines + decaying bell tine)
    const body1 = this.ctx.createOscillator();
    const body2 = this.ctx.createOscillator();
    const tine = this.ctx.createOscillator();

    body1.type = 'sine';
    body2.type = 'triangle';
    tine.type = 'sine';

    body1.frequency.setValueAtTime(freq, time);
    body2.frequency.setValueAtTime(freq * 1.0018, time);
    tine.frequency.setValueAtTime(midi > 72 ? freq * 3 : freq * 4, time);

    const body2G = this.ctx.createGain();
    body2G.gain.value = 0.22;

    const tineG = this.ctx.createGain();
    tineG.gain.setValueAtTime(0.0001, time);
    tineG.gain.linearRampToValueAtTime(isLead ? 0.06 : 0.038, time + 0.008);
    tineG.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isLead ? 2200 : 1500, time);
    lp.frequency.exponentialRampToValueAtTime(isLead ? 980 : 700, time + Math.min(1.4, dur));

    const env = this.ctx.createGain();
    const peak = (isLead ? 0.155 : 0.14) * vel;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.016);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, time + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.35);

    body1.connect(lp);
    body2.connect(body2G);
    body2G.connect(lp);
    tine.connect(tineG);
    tineG.connect(lp);
    lp.connect(env);

    this.connectWithPan(env, pan, isLead ? 0.48 : 0.38);

    const stopAt = time + dur + 0.4;
    body1.start(time);
    body2.start(time);
    tine.start(time);
    body1.stop(stopAt);
    body2.stop(stopAt);
    tine.stop(time + 0.2);
  }

  private playFeltPianoNote(midi: number, time: number, dur: number, vel: number, isLead: boolean, pan = 0.08) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const freq = midiToFreq(midi);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const osc3 = this.ctx.createOscillator();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc3.type = 'sine';

    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2.001, time);
    osc3.frequency.setValueAtTime(freq * 0.9988, time);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.15, time);
    g2.gain.exponentialRampToValueAtTime(0.014, time + Math.min(0.9, dur));

    const g3 = this.ctx.createGain();
    g3.gain.value = 0.45;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isLead ? 1900 : 1240, time);
    lp.frequency.exponentialRampToValueAtTime(600, time + Math.min(1.6, dur));

    const env = this.ctx.createGain();
    const peak = (isLead ? 0.165 : 0.145) * vel;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.022);
    env.gain.exponentialRampToValueAtTime(peak * 0.35, time + dur * 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.45);

    osc1.connect(lp);
    osc2.connect(g2);
    g2.connect(lp);
    osc3.connect(g3);
    g3.connect(lp);
    lp.connect(env);

    this.connectWithPan(env, pan, isLead ? 0.52 : 0.42);

    const stopAt = time + dur + 0.5;
    osc1.start(time);
    osc2.start(time);
    osc3.start(time);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  private playNylonNote(midi: number, time: number, dur: number, vel: number, isLead: boolean, pan = -0.14) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    const freq = midiToFreq(midi);

    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    osc.type = 'triangle';
    harm.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    harm.frequency.setValueAtTime(freq * 2, time);

    const harmG = this.ctx.createGain();
    harmG.gain.setValueAtTime(0.26, time);
    harmG.gain.exponentialRampToValueAtTime(0.018, time + 0.25);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isLead ? 2150 : 1700, time);
    lp.frequency.exponentialRampToValueAtTime(isLead ? 650 : 460, time + Math.min(0.65, dur));
    lp.Q.value = 0.85;

    const env = this.ctx.createGain();
    const peak = (isLead ? 0.16 : 0.13) * vel;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.01);
    env.gain.exponentialRampToValueAtTime(peak * 0.35, time + dur * 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.25);

    osc.connect(lp);
    harm.connect(harmG);
    harmG.connect(lp);
    lp.connect(env);

    this.connectWithPan(env, isLead ? 0.14 : pan, isLead ? 0.44 : 0.34);

    const stopAt = time + dur + 0.3;
    osc.start(time);
    harm.start(time);
    osc.stop(stopAt);
    harm.stop(stopAt);
  }

  // --------------------------------------------------------------------------
  // INSTRUMENT 3: SMOOTH EXPRESSIVE LEAD VOICES (Flute, Vibes, Muted Horn, Piano, Nylon)
  // --------------------------------------------------------------------------
  private playLeadNote(voice: LeadVoice, midi: number, time: number, dur: number, vel: number) {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;

    if (voice === 'rhodes') {
      this.playRhodesNote(midi, time, dur, vel, true);
      return;
    }
    if (voice === 'felt_piano') {
      this.playFeltPianoNote(midi, time, dur, vel, true);
      return;
    }
    if (voice === 'nylon') {
      this.playNylonNote(midi, time, dur, vel, true);
      return;
    }

    const freq = midiToFreq(midi);

    if (voice === 'flute') {
      // Silky breathy wooden flute with delayed natural vibrato
      const osc = this.ctx.createOscillator();
      const oct = this.ctx.createOscillator();
      osc.type = 'sine';
      oct.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      oct.frequency.setValueAtTime(freq * 2, time);

      // Gentle delayed vibrato
      const vib = this.ctx.createOscillator();
      const vibG = this.ctx.createGain();
      vib.frequency.value = 4.9;
      vibG.gain.setValueAtTime(0.0001, time);
      vibG.gain.linearRampToValueAtTime(freq * 0.006, time + Math.min(0.45, dur * 0.5));
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      const octG = this.ctx.createGain();
      octG.gain.value = 0.08;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2100;

      const env = this.ctx.createGain();
      const peak = 0.115 * vel;
      const atk = Math.min(0.14, dur * 0.3);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(peak, time + atk);
      env.gain.setValueAtTime(peak * 0.85, time + Math.max(atk + 0.05, dur * 0.72));
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.25);

      osc.connect(lp);
      oct.connect(octG);
      octG.connect(lp);
      lp.connect(env);

      // Feather-light flute breath air puff on attack
      if (this.noiseBuf) {
        const breath = this.ctx.createBufferSource();
        breath.buffer = this.noiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = freq * 2.2;
        bp.Q.value = 3.5;
        const bEnv = this.ctx.createGain();
        bEnv.gain.setValueAtTime(0.0001, time);
        bEnv.gain.linearRampToValueAtTime(0.012 * vel, time + 0.08);
        bEnv.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(0.45, dur));
        breath.connect(bp);
        bp.connect(bEnv);
        bEnv.connect(env);
        breath.start(time);
        breath.stop(time + Math.min(0.5, dur + 0.05));
      }

      env.connect(this.dryBus);
      const revSend = this.ctx.createGain();
      revSend.gain.value = 0.56;
      env.connect(revSend);
      revSend.connect(this.reverbBus);

      const stopAt = time + dur + 0.3;
      osc.start(time);
      oct.start(time);
      vib.start(time);
      osc.stop(stopAt);
      oct.stop(stopAt);
      vib.stop(stopAt);
      return;
    }

    if (voice === 'vibes') {
      // Smooth Jazz Vibraphone with soft mallet & gentle motor tremolo
      const osc = this.ctx.createOscillator();
      const over = this.ctx.createOscillator();
      osc.type = 'sine';
      over.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      over.frequency.setValueAtTime(freq * 4, time);

      const overG = this.ctx.createGain();
      overG.gain.setValueAtTime(0.08, time);
      overG.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

      const trem = this.ctx.createOscillator();
      const tremG = this.ctx.createGain();
      trem.frequency.value = 5.4;
      tremG.gain.value = 0.022 * vel;

      const env = this.ctx.createGain();
      const peak = 0.145 * vel;
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(peak, time + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.75);

      trem.connect(tremG);
      tremG.connect(env.gain);

      osc.connect(env);
      over.connect(overG);
      overG.connect(env);

      env.connect(this.dryBus);
      const revSend = this.ctx.createGain();
      revSend.gain.value = 0.6;
      env.connect(revSend);
      revSend.connect(this.reverbBus);

      const stopAt = time + dur + 0.8;
      osc.start(time);
      over.start(time);
      trem.start(time);
      osc.stop(stopAt);
      over.stop(time + 0.18);
      trem.stop(stopAt);
      return;
    }

    // Muted Jazz Horn (Smoky Late-Night Lounge Flugelhorn / Soft Sax)
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 1.002, time);

    const vib = this.ctx.createOscillator();
    const vibG = this.ctx.createGain();
    vib.frequency.value = 4.6;
    vibG.gain.setValueAtTime(0.0001, time);
    vibG.gain.linearRampToValueAtTime(freq * 0.005, time + 0.4);
    vib.connect(vibG);
    vibG.connect(osc.frequency);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(620, time);
    lp.frequency.linearRampToValueAtTime(1180, time + 0.16);
    lp.frequency.exponentialRampToValueAtTime(540, time + dur + 0.15);
    lp.Q.value = 1.4;

    const env = this.ctx.createGain();
    const peak = 0.105 * vel;
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(peak, time + 0.13);
    env.gain.setValueAtTime(peak * 0.82, time + Math.max(0.2, dur * 0.72));
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.28);

    osc.connect(lp);
    osc2.connect(lp);
    lp.connect(env);

    env.connect(this.dryBus);
    const revSend = this.ctx.createGain();
    revSend.gain.value = 0.55;
    env.connect(revSend);
    revSend.connect(this.reverbBus);

    const stopAt = time + dur + 0.32;
    osc.start(time);
    osc2.start(time);
    vib.start(time);
    osc.stop(stopAt);
    osc2.stop(stopAt);
    vib.stop(stopAt);
  }

  // --------------------------------------------------------------------------
  // INSTRUMENT 4: WHISPER-SOFT LO-FI KICK, BRUSHED JAZZ SNARE & BOSSA RIM-CLICK
  // --------------------------------------------------------------------------
  private scheduleBrushedPercussion(groove: GrooveStyle, barIdx: number, step: number, time: number) {
    if (!this.ctx || !this.dryBus) return;

    if (groove === 'bossa') {
      // Soft Bossa kick on 1, 2-and, 3, 4-and
      if (step === 0 || step === 6 || step === 8 || step === 14) {
        this.playSoftKick(time, step === 0 || step === 8 ? 0.55 : 0.34);
      }
      // Classic 2-bar Bossa Nova cross-stick rim-click clave
      const isBarA = barIdx % 2 === 0;
      if ((isBarA && (step === 0 || step === 6 || step === 12)) || (!isBarA && (step === 2 || step === 8))) {
        this.playBossaRim(time, 0.42);
      }
      // Feather-light shaker on 8ths
      if (step % 2 === 0) {
        this.playBrushHat(time, step % 4 === 0 ? 0.24 : 0.14);
      }
    } else if (groove === 'lofi') {
      // Classic cozy YouTube Lo-Fi chillhop beat
      if (step === 0 || step === 10 || (barIdx % 2 === 1 && step === 7)) {
        this.playSoftKick(time, step === 0 ? 0.72 : 0.46);
      }
      if (step === 4 || step === 12) {
        this.playBrushSnare(time, 0.44);
      }
      if (step % 2 === 0) {
        this.playBrushHat(time, step % 4 === 0 ? 0.22 : 0.13);
      }
    } else if (groove === 'waltz') {
      if (step === 0) this.playSoftKick(time, 0.38);
      if (step === 4 || step === 8) this.playBrushHat(time, 0.22);
      if (step === 4) this.playBrushSnare(time, 0.18);
    } else if (groove === 'ballad') {
      // Whisper-quiet jazz brushes only
      if (step === 0) this.playSoftKick(time, 0.3);
      if (step === 4 || step === 12) this.playBrushSnare(time, 0.2);
      if (step === 0 || step === 4 || step === 6 || step === 8 || step === 12 || step === 14) {
        this.playBrushHat(time, 0.15);
      }
    } else {
      // Smooth Coffee-Shop Jazz Swing (ride brush pattern: 1, 2, 2-and, 3, 4, 4-and)
      if (step === 0 || step === 8) this.playSoftKick(time, 0.36);
      if (step === 4 || step === 12) this.playBrushSnare(time, 0.24);
      if (step === 0 || step === 4 || step === 6 || step === 8 || step === 12 || step === 14) {
        this.playBrushHat(time, step === 4 || step === 12 ? 0.26 : 0.16);
      }
    }
  }

  private playSoftKick(time: number, vel: number) {
    if (!this.ctx || !this.dryBus) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.09);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 170;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.24 * vel, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.dryBus);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private playBrushSnare(time: number, vel: number) {
    if (!this.ctx || !this.dryBus || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1350;
    bp.Q.value = 0.85;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.11 * vel, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.dryBus);
    src.start(time, Math.random() * 0.4, 0.19);
  }

  private playBossaRim(time: number, vel: number) {
    if (!this.ctx || !this.dryBus) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, time);
    osc.frequency.exponentialRampToValueAtTime(420, time + 0.025);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 920;
    bp.Q.value = 2.8;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.085 * vel, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    osc.connect(bp);
    bp.connect(g);
    g.connect(this.dryBus);
    osc.start(time);
    osc.stop(time + 0.055);
  }

  private playBrushHat(time: number, vel: number) {
    if (!this.ctx || !this.dryBus || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 3900;
    hp.Q.value = 1.1;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.055 * vel, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.075);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.dryBus);
    src.start(time, Math.random() * 0.5, 0.09);
  }
}
