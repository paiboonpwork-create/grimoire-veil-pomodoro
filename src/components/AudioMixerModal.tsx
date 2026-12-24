import React, { useState } from 'react';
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
import type { AppLanguage, GameState } from '../types/game';
import { Icon } from './Icon';

interface AudioMixerModalProps {
  open: boolean;
  state: GameState;
  ambientPreviewing: boolean;
  timerRunning: boolean;
  onClose: () => void;
  onToggleBgm: () => void;
  onSelectBgmTrack: (track: BgmTrackId) => void;
  onChangeBgmVolume: (vol: number) => void;
  onToggleAmbientEnabled: () => void;
  onSelectAmbient: (sound: AmbientSoundId) => void;
  onToggleAmbientPreview: () => void;
  onChangeAmbientVolume: (vol: number) => void;
  onToggleSfx: () => void;
}

export const AudioMixerModal: React.FC<AudioMixerModalProps> = ({
  open,
  state,
  ambientPreviewing,
  timerRunning,
  onClose,
  onToggleBgm,
  onSelectBgmTrack,
  onChangeBgmVolume,
  onToggleAmbientEnabled,
  onSelectAmbient,
  onToggleAmbientPreview,
  onChangeAmbientVolume,
  onToggleSfx,
}) => {
  const [bgmCat, setBgmCat] = useState<BgmCategoryId | 'all'>('all');
  const [ambientCat, setAmbientCat] = useState<AmbientCategoryId | 'all'>('all');

  if (!open) return null;

  const lang: AppLanguage = state.language === 'en' ? 'en' : 'th';
  const allBgmTracks = BGM_TRACKS.filter((t) => t.id !== 'off');
  const playableBgmTracks =
    bgmCat === 'all' ? allBgmTracks : allBgmTracks.filter((t) => t.category === bgmCat);

  const allAmbients = AMBIENT_SOUNDS.filter((s) => s.id !== 'off');
  const playableAmbients =
    ambientCat === 'all' ? allAmbients : allAmbients.filter((s) => s.category === ambientCat);

  const handleRandomBgm = () => {
    const others = allBgmTracks.filter((t) => t.id !== state.bgmTrack);
    const pick = others[Math.floor(Math.random() * others.length)] || allBgmTracks[0];
    if (pick) onSelectBgmTrack(pick.id);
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
            <p className="eyebrow">ARCANE SOUNDSTUDIO · 14 BGM & 40 NOISE</p>
            <h2 className="font-display" style={{ fontSize: 23, fontWeight: 700, margin: '2px 0 0' }}>
              {tx(lang, 'เพลงประกอบและคลื่นโฟกัส', 'Music & Focus Soundscapes')}
            </h2>
          </div>
          <button id="closeAudioMixerBtn" onClick={onClose} aria-label={tx(lang, 'ปิด', 'Close')} className="btn-subtle" style={{ padding: 6 }}>
            <Icon name="x" size={17} />
          </button>
        </div>

        <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
          {/* 1. RPG BGM (14 Studio Tracks) */}
          <section className="surface-inset" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="music" size={16} style={{ color: 'var(--gold)' }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {tx(lang, 'เพลง Cafe Jazz & Lo-Fi (14 บทเพลง)', 'Cafe Jazz & Lo-Fi BGM (14 Tracks)')}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {tx(lang, 'Studio Audio MP3 สมูทใส ไร้เสียงซ่า มิกซ์คู่ White Noise ได้', 'Crystal-clear offline MP3 audio · Mix freely with White Noise')}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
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

            {/* BGM Category Filter Pills */}
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {BGM_CATEGORIES.map((c) => {
                const active = bgmCat === c.id;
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
                    {localizeBgmCategory(c.id, c.label, lang)}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto', paddingRight: 2 }}>
              {playableBgmTracks.map((rawTrack) => {
                const track = localizeBgm(rawTrack, lang);
                const selected = state.bgmTrack === track.id;
                return (
                  <button
                    key={track.id}
                    onClick={() => onSelectBgmTrack(track.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 11,
                      textAlign: 'left',
                      background: selected ? 'var(--chip-gold-bg)' : 'var(--card-item-bg)',
                      border: `1px solid ${selected ? 'var(--chip-gold-border)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <Icon name={track.icon} size={15} style={{ color: selected ? 'var(--chip-gold-text)' : 'var(--text-muted)', flexShrink: 0 }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: selected ? 'var(--chip-gold-text)' : 'var(--text-main)' }}>
                        {track.label}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 1 }}>{track.desc}</div>
                    </div>
                    {selected && state.bgmEnabled && (
                      <span style={{ fontSize: 10, color: 'var(--chip-gold-text)', fontWeight: 800, flexShrink: 0 }}>
                        ♪ {tx(lang, 'เล่นอยู่', 'Playing')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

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

          {/* 2. Pomodoro White Noise & Ambient Soundscapes (40 Sounds) */}
          <section className="surface-inset" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="headphones" size={16} style={{ color: 'var(--text-sky-accent)' }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>
                    {tx(lang, 'White Noise & บรรยากาศโฟกัส (40 เสียง)', 'White Noise & Focus Ambience (40 Sounds)')}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {tx(lang, 'ลูปไร้รอยต่อ ครบทุกสี Noise + คลื่นสมอง + ธรรมชาติ + คาเฟ่/เครื่องบิน/ยาน', 'Seamless loops · Color noises, brainwaves, nature & cozy places')}
                  </div>
                </div>
              </div>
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
                    {localizeAmbientCategory(c.id, c.label, lang)}
                  </button>
                );
              })}
            </div>

            {/* Framed Audio File List Container */}
            <div
              style={{
                padding: 7,
                borderRadius: 13,
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 7,
                maxHeight: 240,
                overflowY: 'auto',
                overflowX: 'hidden',
              }}
            >
              {playableAmbients.map((rawSound) => {
                const sound = localizeAmbient(rawSound, lang);
                const selected = state.ambientSound === sound.id;
                return (
                  <button
                    key={sound.id}
                    onClick={() => onSelectAmbient(sound.id)}
                    style={{
                      minWidth: 0,
                      width: '100%',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 7,
                      padding: '8px 9px',
                      borderRadius: 11,
                      textAlign: 'left',
                      background: selected ? 'var(--chip-sky-bg)' : 'var(--bg-inset)',
                      border: `1.5px solid ${selected ? 'var(--chip-sky-border)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <Icon
                      name={sound.icon}
                      size={15}
                      style={{ color: selected ? 'var(--text-sky-accent)' : 'var(--text-muted)', marginTop: 1, flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: selected ? 'var(--chip-sky-text)' : 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {sound.shortLabel}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.35 }}>
                        {sound.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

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

          {/* 3. SFX Toggle */}
          <div
            className="surface-inset"
            style={{ padding: '11px 13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name={state.sfxEnabled ? 'volume-2' : 'volume-x'} size={16} style={{ color: 'var(--gold)' }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>
                  {tx(lang, 'เสียงเอฟเฟกต์ต่อสู้และแจ้งเตือน (SFX)', 'Battle & Alert Sound Effects (SFX)')}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  {tx(lang, 'ร่ายเวทย์, โจมตีบอส, เลเวลอัป และระฆังครบเวลา', 'Spell casts, boss hits, level-ups & timer chimes')}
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
