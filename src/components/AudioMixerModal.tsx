import React, { useRef, useState } from 'react';
import {
  AMBIENT_CATEGORIES,
  AMBIENT_SOUNDS,
  BGM_CATEGORIES,
  BGM_TRACKS,
  type AmbientCategoryId,
  type BgmCategoryId,
} from '../data/gameData';
import {
  localizeAmbient,
  localizeAmbientCategory,
  localizeBgm,
  localizeBgmCategory,
  tx,
} from '../i18n/translations';
import type { AmbientSoundId, BgmTrackId } from '../services/audioEngine';
import {
  formatAudioDuration,
  formatAudioSize,
  type CustomAudioKind,
  type CustomAudioTrack,
} from '../services/customAudioStore';
import type { AppLanguage, BgmPlayMode, GameState } from '../types/game';
import { Icon } from './Icon';

interface AudioMixerModalProps {
  open: boolean;
  state: GameState;
  customTracks: CustomAudioTrack[];
  ambientPreviewing: boolean;
  timerRunning: boolean;
  onClose: () => void;
  onToggleBgm: () => void;
  onSelectBgmTrack: (track: BgmTrackId) => void;
  onChangeBgmVolume: (vol: number) => void;
  onChangeBgmPlayMode: (mode: BgmPlayMode) => void;
  onToggleAmbientEnabled: () => void;
  onSelectAmbient: (sound: AmbientSoundId) => void;
  onToggleAmbientPreview: () => void;
  onChangeAmbientVolume: (vol: number) => void;
  onToggleSfx: () => void;
  onToggleCombatSfx: () => void;
  onAddCustomAudio: (kind: CustomAudioKind, files: FileList) => Promise<void>;
}

export const AudioMixerModal: React.FC<AudioMixerModalProps> = ({
  open,
  state,
  customTracks,
  ambientPreviewing,
  timerRunning,
  onClose,
  onToggleBgm,
  onSelectBgmTrack,
  onChangeBgmVolume,
  onChangeBgmPlayMode,
  onToggleAmbientEnabled,
  onSelectAmbient,
  onToggleAmbientPreview,
  onChangeAmbientVolume,
  onToggleSfx,
  onToggleCombatSfx,
  onAddCustomAudio,
}) => {
  const [bgmCat, setBgmCat] = useState<BgmCategoryId | 'all' | 'custom'>('all');
  const [bgmQuery, setBgmQuery] = useState('');
  const [inspectedBgmId, setInspectedBgmId] = useState<BgmTrackId | null>(null);
  const [ambientCat, setAmbientCat] = useState<AmbientCategoryId | 'all' | 'custom'>('all');
  const [inspectedAmbientId, setInspectedAmbientId] = useState<AmbientSoundId | null>(null);
  const bgmInputRef = useRef<HTMLInputElement | null>(null);
  const ambientInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';

  const customBgmItems = customTracks
    .filter((t) => t.kind === 'bgm')
    .map((t) => {
      const dur = formatAudioDuration(t.durationSec);
      return {
        id: t.id as BgmTrackId,
        label: t.name,
        desc: `${tx(lang, 'ไฟล์ MP3 ส่วนตัว', 'Custom MP3')}${dur ? ` · ${dur}` : ''} · ${formatAudioSize(t.sizeBytes)}`,
        icon: 'music',
        isCustom: true,
      };
    });

  const customAmbientItems = customTracks
    .filter((t) => t.kind === 'ambient')
    .map((t) => {
      const dur = formatAudioDuration(t.durationSec);
      return {
        id: t.id as AmbientSoundId,
        label: t.name,
        shortLabel: t.name,
        desc: `${tx(lang, 'White Noise ส่วนตัว', 'Custom MP3 Loop')}${dur ? ` · ${dur}` : ''} · ${formatAudioSize(t.sizeBytes)}`,
        icon: 'headphones',
        isCustom: true,
      };
    });

  const builtinBgmTracks = BGM_TRACKS.filter((t) => t.id !== 'off').map((raw) => ({
    ...localizeBgm(raw, lang),
    isCustom: false,
  }));

  const allBgmTracks = [...customBgmItems, ...builtinBgmTracks];
  const playableBgmTracks =
    bgmCat === 'all'
      ? allBgmTracks
      : bgmCat === 'custom'
        ? customBgmItems
        : builtinBgmTracks.filter((t) => t.category === bgmCat);

  const builtinAmbients = AMBIENT_SOUNDS.filter((s) => s.id !== 'off').map((raw) => ({
    ...localizeAmbient(raw, lang),
    isCustom: false,
  }));

  const allAmbients = [...customAmbientItems, ...builtinAmbients];
  const playableAmbients =
    ambientCat === 'all'
      ? allAmbients
      : ambientCat === 'custom'
        ? customAmbientItems
        : builtinAmbients.filter((s) => s.category === ambientCat);

  const handleRandomBgm = () => {
    const others = allBgmTracks.filter((t) => t.id !== state.bgmTrack);
    const pick = others[Math.floor(Math.random() * others.length)] || allBgmTracks[0];
    if (pick) onSelectBgmTrack(pick.id);
  };

  const handleQuickUpload = async (kind: CustomAudioKind, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await onAddCustomAudio(kind, files);
    e.target.value = '';
    if (kind === 'bgm') setBgmCat('custom');
    else setAmbientCat('custom');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="surface-card surface-card-gold modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '15px 16px 12px',
            borderBottom: '1px solid var(--divider-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <p className="eyebrow">
              ARCANE SOUNDSTUDIO · {builtinBgmTracks.length + customBgmItems.length} BGM & {builtinAmbients.length + customAmbientItems.length} NOISE
            </p>
            <h2 className="font-display" style={{ fontSize: 23, fontWeight: 700, margin: '2px 0 0' }}>
              {tx(lang, 'เพลงประกอบและคลื่นโฟกัส', 'Music & Focus Soundscapes')}
            </h2>
          </div>
          <button id="closeAudioMixerBtn" onClick={onClose} aria-label={tx(lang, 'ปิด', 'Close')} className="btn-subtle" style={{ padding: 6 }}>
            <Icon name="x" size={17} />
          </button>
        </div>

        <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
          {/* 1. RPG BGM (24 Studio Tracks + Custom MP3s) */}
          <section className="surface-inset" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Icon name="music" size={16} style={{ color: 'var(--gold)', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {tx(
                      lang,
                      `เพลง JRPG Lo-Fi & Cafe Jazz (${builtinBgmTracks.length + customBgmItems.length} บทเพลง)`,
                      `JRPG Lo-Fi & Cafe Jazz BGM (${builtinBgmTracks.length + customBgmItems.length} Tracks)`
                    )}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {tx(lang, 'Studio MP3 + เพิ่มไฟล์ MP3 ส่วนตัวได้ มิกซ์คู่ White Noise ได้', 'Offline MP3 + Custom MP3s · Mix freely with White Noise')}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                <button
                  id="mixerAddCustomBgmBtn"
                  onClick={() => bgmInputRef.current?.click()}
                  className="btn-subtle"
                  style={{ padding: '5px 7px', fontSize: 10, color: 'var(--text-gold-accent)' }}
                  title={tx(lang, 'เพิ่มไฟล์ MP3 เป็น BGM', 'Add custom MP3 BGM')}
                >
                  <Icon name="plus" size={11} />
                  <span>MP3</span>
                </button>
                <input
                  ref={bgmInputRef}
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac"
                  multiple
                  onChange={(e) => void handleQuickUpload('bgm', e)}
                  style={{ display: 'none' }}
                />
                <button
                  id="mixerRandomBgmBtn"
                  onClick={handleRandomBgm}
                  className="btn-subtle"
                  style={{ padding: '5px 8px', fontSize: 10, color: 'var(--text-gold-accent)' }}
                  title={tx(lang, 'สุ่มเพลง RPG', 'Shuffle BGM track')}
                >
                  <Icon name="sparkles" size={11} />
                  <span>{tx(lang, 'สุ่ม', 'Shuffle')}</span>
                </button>
                <button
                  id="mixerToggleBgmBtn"
                  onClick={onToggleBgm}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 700,
                    background: state.bgmEnabled ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                    border: `1px solid ${state.bgmEnabled ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                    color: state.bgmEnabled ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                  }}
                >
                  {state.bgmEnabled ? tx(lang, 'เปิดอยู่', 'ON') : tx(lang, 'ปิดอยู่', 'OFF')}
                </button>
              </div>
            </div>

            {/* BGM Playback Mode Selector (Shuffle / Sequential / Single Loop) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                flexWrap: 'wrap',
                padding: '6px 8px',
                borderRadius: 10,
                background: 'var(--card-item-bg)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', marginRight: 2 }}>
                {tx(lang, 'โหมดเล่น:', 'Mode:')}
              </span>
              {(
                [
                  {
                    id: 'shuffle' as BgmPlayMode,
                    icon: 'shuffle',
                    th: 'สุ่มเพลง',
                    en: 'Shuffle',
                    descTh: 'สุ่มเปลี่ยนเพลงถัดไปอัตโนมัติเมื่อจบเพลง',
                    descEn: 'Auto-shuffle to a new track when each song ends',
                  },
                  {
                    id: 'sequential' as BgmPlayMode,
                    icon: 'list-music',
                    th: 'ไล่ตามเพลง',
                    en: 'In Order',
                    descTh: 'เล่นเรียงตามลำดับเพลงถัดไปอัตโนมัติ',
                    descEn: 'Play tracks sequentially in playlist order',
                  },
                  {
                    id: 'single' as BgmPlayMode,
                    icon: 'repeat-1',
                    th: 'วนเพลงเดียว',
                    en: 'Repeat 1',
                    descTh: 'เล่นวนเพลงที่เลือกอยู่ซ้ำต่อเนื่อง',
                    descEn: 'Loop the currently selected track continuously',
                  },
                ] as const
              ).map((m) => {
                const currentMode: BgmPlayMode = state.bgmPlayMode ?? 'shuffle';
                const active = currentMode === m.id;
                return (
                  <button
                    key={m.id}
                    id={`bgmPlayMode_${m.id}`}
                    type="button"
                    onClick={() => onChangeBgmPlayMode(m.id)}
                    title={tx(lang, m.descTh, m.descEn)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '4px 9px',
                      borderRadius: 999,
                      fontSize: 10.5,
                      fontWeight: 700,
                      background: active ? 'var(--chip-gold-bg)' : 'transparent',
                      border: `1px solid ${active ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                      color: active ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon name={m.icon} size={11} />
                    <span>{tx(lang, m.th, m.en)}</span>
                  </button>
                );
              })}
            </div>

            {/* BGM Category Filter Pills */}
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {BGM_CATEGORIES.map((c) => {
                const active = bgmCat === c.id;
                const label =
                  c.id === 'all'
                    ? tx(
                        lang,
                        `ทั้งหมด (${builtinBgmTracks.length + customBgmItems.length})`,
                        `All (${builtinBgmTracks.length + customBgmItems.length})`
                      )
                    : localizeBgmCategory(c.id, c.label, lang);
                return (
                  <button
                    key={c.id}
                    onClick={() => setBgmCat(c.id)}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 999,
                      fontSize: 10,
                      fontWeight: 700,
                      background: active ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                      border: `1px solid ${active ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                      color: active ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
              <button
                onClick={() => setBgmCat('custom')}
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  fontSize: 10,
                  fontWeight: 700,
                  background: bgmCat === 'custom' ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                  border: `1px solid ${bgmCat === 'custom' ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                  color: bgmCat === 'custom' ? 'var(--chip-gold-text)' : 'var(--text-secondary)',
                }}
              >
                {tx(lang, `ส่วนตัว (${customBgmItems.length})`, `Custom (${customBgmItems.length})`)}
              </button>
            </div>

            {/* Quick Search Input for Large BGM Libraries */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type="text"
                value={bgmQuery}
                onChange={(e) => setBgmQuery(e.target.value)}
                placeholder={tx(lang, 'ค้นหาชื่อเพลง...', 'Search tracks...')}
                aria-label={tx(lang, 'ค้นหาชื่อเพลง BGM', 'Search BGM tracks')}
                style={{
                  width: '100%',
                  padding: '6px 28px 6px 10px',
                  borderRadius: 9,
                  fontSize: 11,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-main)',
                  outline: 'none',
                }}
              />
              {bgmQuery && (
                <button
                  type="button"
                  onClick={() => setBgmQuery('')}
                  aria-label={tx(lang, 'ล้างคำค้นหา', 'Clear search')}
                  style={{
                    position: 'absolute',
                    right: 6,
                    padding: 2,
                    borderRadius: 999,
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <Icon name="x" size={12} />
                </button>
              )}
            </div>

            {(() => {
              const q = bgmQuery.trim().toLowerCase();
              const filteredBgmTracks = q
                ? playableBgmTracks.filter(
                    (t) => t.label.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q)
                  )
                : playableBgmTracks;
              return (
                <>
                  <div
                    style={{
                      padding: 6,
                      borderRadius: 12,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      display: filteredBgmTracks.length === 0 ? 'block' : 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: 6,
                      maxHeight: 240,
                      overflowY: 'auto',
                      overflowX: 'hidden',
                    }}
                  >
                    {filteredBgmTracks.length === 0 ? (
                      <div
                        style={{
                          padding: '14px 10px',
                          textAlign: 'center',
                          fontSize: 11,
                          color: 'var(--text-muted)',
                        }}
                      >
                        {q
                          ? tx(lang, `ไม่พบเพลงที่ตรงกับ "${bgmQuery}"`, `No tracks matching "${bgmQuery}"`)
                          : tx(
                              lang,
                              'ยังไม่มีเพลง BGM ส่วนตัว กดปุ่ม "+ MP3" ด้านบนหรือเพิ่มในหน้าตั้งค่าได้เลย',
                              'No custom BGM yet. Tap "+ MP3" above or add files in Settings.'
                            )}
                      </div>
                    ) : (
                      filteredBgmTracks.map((track) => {
                        const selected = state.bgmTrack === track.id;
                        return (
                          <button
                            key={track.id}
                            onClick={() => {
                              setInspectedBgmId(track.id);
                              onSelectBgmTrack(track.id);
                            }}
                            style={{
                              minWidth: 0,
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              padding: '7px 8px',
                              borderRadius: 9,
                              textAlign: 'left',
                              background: selected ? 'var(--chip-gold-bg)' : 'var(--bg-inset)',
                              border: `1.5px solid ${selected ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                            }}
                          >
                            <Icon
                              name={selected && state.bgmEnabled ? 'music' : track.icon}
                              size={13}
                              style={{ color: selected ? 'var(--chip-gold-text)' : 'var(--text-muted)', flexShrink: 0 }}
                            />
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: selected ? 'var(--chip-gold-text)' : 'var(--text-main)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                flex: 1,
                                minWidth: 0,
                              }}
                            >
                              {track.label}
                            </span>
                            {selected && state.bgmEnabled ? (
                              <span style={{ fontSize: 10, color: 'var(--chip-gold-text)', fontWeight: 800, flexShrink: 0 }}>
                                ♪
                              </span>
                            ) : track.isCustom ? (
                              <span
                                style={{
                                  fontSize: 8,
                                  fontWeight: 800,
                                  padding: '1px 4px',
                                  borderRadius: 999,
                                  background: 'var(--chip-gold-bg)',
                                  border: '1px solid var(--chip-gold-border)',
                                  color: 'var(--chip-gold-text)',
                                  flexShrink: 0,
                                }}
                              >
                                MP3
                              </span>
                            ) : null}
                          </button>
                        );
                      })
                    )}
                  </div>

                  {(() => {
                    if (!inspectedBgmId) return null;
                    const info =
                      builtinBgmTracks.find((t) => t.id === inspectedBgmId) ||
                      customBgmItems.find((t) => t.id === inspectedBgmId);
                    if (!info) return null;
                    return (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 8,
                          padding: '7px 10px',
                          borderRadius: 10,
                          background: 'var(--chip-gold-bg)',
                          border: '1px solid var(--chip-gold-border)',
                        }}
                      >
                        <Icon name={info.icon} size={13} style={{ color: 'var(--chip-gold-text)', marginTop: 2, flexShrink: 0 }} />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--chip-gold-text)' }}>{info.label}</div>
                          <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 1, lineHeight: 1.35 }}>{info.desc}</div>
                        </div>
                      </div>
                    );
                  })()}
                </>
              );
            })()}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 2 }}>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600, minWidth: 74 }}>
                {tx(lang, 'ความดัง BGM', 'BGM Volume')}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(state.bgmVolume * 100)}
                onChange={(e) => onChangeBgmVolume(Number(e.target.value) / 100)}
                className="gold-slider"
                aria-label={tx(lang, 'ระดับเสียงเพลงประกอบ RPG', 'RPG BGM volume')}
              />
              <span className="tabular-nums" style={{ fontSize: 11, color: 'var(--text-gold-accent)', fontWeight: 700, minWidth: 32, textAlign: 'right' }}>
                {Math.round(state.bgmVolume * 100)}%
              </span>
            </div>
          </section>

          {/* 2. Pomodoro White Noise & Ambient Soundscapes (40 Sounds + Custom MP3s) */}
          <section className="surface-inset" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Icon name="headphones" size={16} style={{ color: 'var(--text-sky-accent)', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {tx(
                      lang,
                      `White Noise & บรรยากาศโฟกัส (${builtinAmbients.length + customAmbientItems.length} เสียง)`,
                      `White Noise & Focus Ambience (${builtinAmbients.length + customAmbientItems.length} Sounds)`
                    )}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {tx(lang, 'ลูปไร้รอยต่อ ครบทุกสี Noise + คลื่นสมอง + ธรรมชาติ + ไฟล์ MP3 ส่วนตัว', 'Seamless loops · Color noises, brainwaves, nature & custom MP3s')}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                <button
                  id="mixerAddCustomAmbientBtn"
                  onClick={() => ambientInputRef.current?.click()}
                  className="btn-subtle"
                  style={{ padding: '5px 7px', fontSize: 10, color: 'var(--text-sky-accent)' }}
                  title={tx(lang, 'เพิ่มไฟล์ MP3 เป็น White Noise', 'Add custom MP3 White Noise')}
                >
                  <Icon name="plus" size={11} />
                  <span>MP3</span>
                </button>
                <input
                  ref={ambientInputRef}
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac"
                  multiple
                  onChange={(e) => void handleQuickUpload('ambient', e)}
                  style={{ display: 'none' }}
                />
                <button
                  id="mixerToggleAmbientBtn"
                  onClick={onToggleAmbientEnabled}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 700,
                    background: state.ambientEnabled ? 'var(--chip-sky-bg)' : 'var(--card-item-bg)',
                    border: `1px solid ${state.ambientEnabled ? 'var(--chip-sky-border)' : 'var(--border-subtle)'}`,
                    color: state.ambientEnabled ? 'var(--chip-sky-text)' : 'var(--text-muted)',
                    flexShrink: 0,
                  }}
                >
                  {state.ambientEnabled ? tx(lang, 'เปิดอยู่', 'ON') : tx(lang, 'ปิดอยู่', 'OFF')}
                </button>
              </div>
            </div>

            {/* Distinct Gold Category Header Tabs */}
            <div
              style={{
                display: 'flex',
                gap: 4,
                flexWrap: 'wrap',
                padding: 4,
                borderRadius: 12,
                background: 'var(--card-item-bg)',
                border: '1px solid var(--border-gold)',
              }}
            >
              {AMBIENT_CATEGORIES.map((c) => {
                const active = ambientCat === c.id;
                const label =
                  c.id === 'all'
                    ? tx(lang, `ทั้งหมด (${builtinAmbients.length + customAmbientItems.length})`, `All (${builtinAmbients.length + customAmbientItems.length})`)
                    : localizeAmbientCategory(c.id, c.label, lang);
                return (
                  <button
                    key={c.id}
                    onClick={() => setAmbientCat(c.id)}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 8,
                      fontSize: 10,
                      fontWeight: 800,
                      background: active ? 'var(--chip-gold-active-bg)' : 'transparent',
                      border: `1px solid ${active ? 'var(--chip-gold-border)' : 'transparent'}`,
                      color: active ? 'var(--chip-gold-active-text)' : 'var(--text-secondary)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
              <button
                onClick={() => setAmbientCat('custom')}
                style={{
                  padding: '4px 9px',
                  borderRadius: 8,
                  fontSize: 10,
                  fontWeight: 800,
                  background: ambientCat === 'custom' ? 'var(--chip-gold-active-bg)' : 'transparent',
                  border: `1px solid ${ambientCat === 'custom' ? 'var(--chip-gold-border)' : 'transparent'}`,
                  color: ambientCat === 'custom' ? 'var(--chip-gold-active-text)' : 'var(--text-secondary)',
                }}
              >
                {tx(lang, `ส่วนตัว (${customAmbientItems.length})`, `Custom (${customAmbientItems.length})`)}
              </button>
            </div>

            {/* Framed Audio File List Container */}
            <div
              style={{
                padding: 7,
                borderRadius: 13,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                display: playableAmbients.length === 0 ? 'block' : 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 7,
                maxHeight: 240,
                overflowY: 'auto',
                overflowX: 'hidden',
              }}
            >
              {playableAmbients.length === 0 ? (
                <div
                  style={{
                    padding: '14px 10px',
                    textAlign: 'center',
                    fontSize: 11,
                    color: 'var(--text-muted)',
                  }}
                >
                  {tx(
                    lang,
                    'ยังไม่มีเสียง White Noise ส่วนตัว กดปุ่ม "+ MP3" ด้านบนหรือเพิ่มในหน้าตั้งค่าได้เลย',
                    'No custom White Noise yet. Tap "+ MP3" above or add files in Settings.'
                  )}
                </div>
              ) : (
                playableAmbients.map((sound) => {
                  const selected = state.ambientSound === sound.id;
                  return (
                    <button
                      key={sound.id}
                      onClick={() => {
                        setInspectedAmbientId(sound.id);
                        onSelectAmbient(sound.id);
                      }}
                      style={{
                        minWidth: 0,
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 7,
                        padding: '8px 9px',
                        borderRadius: 10,
                        textAlign: 'left',
                        background: selected ? 'var(--chip-sky-bg)' : 'var(--bg-inset)',
                        border: `1.5px solid ${selected ? 'var(--chip-sky-border)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <Icon
                        name={sound.icon}
                        size={14}
                        style={{ color: selected ? 'var(--text-sky-accent)' : 'var(--text-muted)', flexShrink: 0 }}
                      />
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: selected ? 'var(--chip-sky-text)' : 'var(--text-main)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          flex: 1,
                          minWidth: 0,
                        }}
                      >
                        {sound.shortLabel}
                      </span>
                      {sound.isCustom && (
                        <span
                          style={{
                            fontSize: 8.5,
                            fontWeight: 800,
                            padding: '1px 4px',
                            borderRadius: 999,
                            background: 'var(--chip-sky-bg)',
                            border: '1px solid var(--chip-sky-border)',
                            color: 'var(--chip-sky-text)',
                            flexShrink: 0,
                          }}
                        >
                          MP3
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {(() => {
              if (!inspectedAmbientId) return null;
              const info =
                builtinAmbients.find((s) => s.id === inspectedAmbientId) ||
                customAmbientItems.find((s) => s.id === inspectedAmbientId);
              if (!info) return null;
              return (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--chip-sky-bg)',
                    border: '1px solid var(--chip-sky-border)',
                  }}
                >
                  <Icon name={info.icon} size={14} style={{ color: 'var(--text-sky-accent)', marginTop: 2, flexShrink: 0 }} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--chip-sky-text)' }}>{info.label}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.4 }}>{info.desc}</div>
                  </div>
                </div>
              );
            })()}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 2 }}>
              <button
                id="mixerPreviewAmbientBtn"
                onClick={onToggleAmbientPreview}
                disabled={timerRunning}
                className="btn-subtle"
                style={{
                  padding: '6px 11px',
                  fontSize: 11,
                  background: ambientPreviewing ? 'var(--chip-sky-bg)' : 'var(--card-item-bg)',
                  borderColor: ambientPreviewing ? 'var(--chip-sky-border)' : undefined,
                  color: ambientPreviewing ? 'var(--chip-sky-text)' : undefined,
                }}
              >
                <Icon name={ambientPreviewing ? 'square' : 'play'} size={12} />
                <span>
                  {timerRunning
                    ? tx(lang, 'กำลังเล่นในโฟกัส', 'Playing in Focus')
                    : ambientPreviewing
                      ? tx(lang, 'หยุดลองฟัง', 'Stop Preview')
                      : tx(lang, 'ลองฟังเสียงนี้', 'Preview Sound')}
                </span>
              </button>

              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(state.ambientVolume * 100)}
                  onChange={(e) => onChangeAmbientVolume(Number(e.target.value) / 100)}
                  className="gold-slider"
                  aria-label={tx(lang, 'ระดับเสียงบรรยากาศโหมดโฟกัส', 'Focus ambient volume')}
                />
                <span className="tabular-nums" style={{ fontSize: 11, color: 'var(--text-sky-accent)', fontWeight: 700, minWidth: 32, textAlign: 'right' }}>
                  {Math.round(state.ambientVolume * 100)}%
                </span>
              </div>
            </div>
          </section>

          {/* 3. Combat Attack SFX Toggle */}
          <div
            className="surface-inset"
            style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon
                name={state.combatSfxEnabled ? 'swords' : 'volume-x'}
                size={16}
                style={{ color: state.combatSfxEnabled ? 'var(--text-sky-accent)' : 'var(--text-muted)' }}
              />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>
                  {tx(lang, 'เสียงเอฟเฟคตอนโจมตีตามธาตุสกิล', 'Skill-Aware Combat Attack SFX')}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {tx(lang, 'เสียงร่ายและปะทะ 12 ธาตุ (ไฟ, น้ำแข็ง, สายฟ้า, ดาบ, กาลเวลา ฯลฯ) + เกราะ/ฮีล', '12 elemental cast & impact sounds (fire, ice, storm, slash, chrono) + guard/heal')}
                </div>
              </div>
            </div>
            <button
              onClick={onToggleCombatSfx}
              className="btn-subtle"
              style={{
                padding: '6px 12px',
                fontSize: 11,
                flexShrink: 0,
                background: state.combatSfxEnabled ? 'var(--chip-sky-bg)' : 'var(--card-item-bg)',
                borderColor: state.combatSfxEnabled ? 'var(--chip-sky-border)' : undefined,
                color: state.combatSfxEnabled ? 'var(--chip-sky-text)' : 'var(--text-muted)',
              }}
            >
              {state.combatSfxEnabled ? tx(lang, 'เปิด', 'ON') : tx(lang, 'ปิด', 'OFF')}
            </button>
          </div>

          {/* 4. UI & Alert SFX Toggle */}
          <div
            className="surface-inset"
            style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name={state.sfxEnabled ? 'volume-2' : 'volume-x'} size={16} style={{ color: 'var(--gold)' }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>
                  {tx(lang, 'เสียงแจ้งเตือนและเลเวลอัป (UI SFX)', 'UI & Alert Sound Effects')}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {tx(lang, 'ระฆังครบเวลา, เลเวลอัป, กดใช้ยา และปุ่มเมนู', 'Timer chimes, level-ups, potions & menu clicks')}
                </div>
              </div>
            </div>
            <button
              onClick={onToggleSfx}
              className="btn-subtle"
              style={{
                padding: '6px 12px',
                fontSize: 11,
                background: state.sfxEnabled ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                borderColor: state.sfxEnabled ? 'var(--chip-gold-border)' : undefined,
                color: state.sfxEnabled ? 'var(--chip-gold-text)' : 'var(--text-muted)',
              }}
            >
              {state.sfxEnabled ? tx(lang, 'เปิด', 'ON') : tx(lang, 'ปิด', 'OFF')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
