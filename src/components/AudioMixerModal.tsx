import React from 'react';
import { AMBIENT_SOUNDS, BGM_TRACKS } from '../data/gameData';
import type { AmbientSoundId, BgmTrackId } from '../services/audioEngine';
import type { GameState } from '../types/game';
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
  if (!open) return null;

  const playableBgmTracks = BGM_TRACKS.filter((t) => t.id !== 'off');
  const playableAmbients = AMBIENT_SOUNDS.filter((s) => s.id !== 'off');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="surface-card surface-card-gold modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '15px 16px 12px',
            borderBottom: '1px solid rgba(133,108,72,0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div>
            <p className="eyebrow">ARCANE SOUNDSTUDIO · OFFLINE AUDIO</p>
            <h2 className="font-display" style={{ fontSize: 24, fontWeight: 700, margin: '2px 0 0' }}>
              เพลงประกอบและเสียงโฟกัส
            </h2>
          </div>
          <button id="closeAudioMixerBtn" onClick={onClose} aria-label="ปิด" className="btn-subtle" style={{ padding: 6 }}>
            <Icon name="x" size={17} />
          </button>
        </div>

        <div style={{ padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
          {/* 1. RPG BGM */}
          <section className="surface-inset" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="music" size={16} style={{ color: '#d97706' }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>เพลงประกอบ RPG คลอเบาๆ</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>เล่นคลอทั้งแอปและฟังคู่กับเสียงโฟกัสได้</div>
                </div>
              </div>
              <button
                id="mixerToggleBgmBtn"
                onClick={onToggleBgm}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                  background: state.bgmEnabled ? '#fef3c7' : '#ffffff',
                  border: `1px solid ${state.bgmEnabled ? '#f59e0b' : 'var(--border-subtle)'}`,
                  color: state.bgmEnabled ? '#b45309' : 'var(--text-muted)',
                }}
              >
                {state.bgmEnabled ? 'เปิดอยู่' : 'ปิดอยู่'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {playableBgmTracks.map((track) => {
                const selected = state.bgmTrack === track.id;
                return (
                  <button
                    key={track.id}
                    onClick={() => onSelectBgmTrack(track.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '9px 11px',
                      borderRadius: 11,
                      textAlign: 'left',
                      background: selected ? '#fef3c7' : '#ffffff',
                      border: `1px solid ${selected ? '#f59e0b' : 'rgba(133,108,72,0.14)'}`,
                    }}
                  >
                    <Icon name={track.icon} size={15} style={{ color: selected ? '#b45309' : 'var(--text-muted)', flexShrink: 0 }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: selected ? '#92400e' : 'var(--text-main)' }}>
                        {track.label}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 1 }}>{track.desc}</div>
                    </div>
                    {selected && state.bgmEnabled && (
                      <span style={{ fontSize: 10, color: '#b45309', fontWeight: 800 }}>♪ เล่นอยู่</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 2 }}>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600, minWidth: 74 }}>ความดัง BGM</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(state.bgmVolume * 100)}
                onChange={(e) => onChangeBgmVolume(Number(e.target.value) / 100)}
                className="gold-slider"
                aria-label="ระดับเสียงเพลงประกอบ RPG"
              />
              <span className="tabular-nums" style={{ fontSize: 11, color: '#b45309', fontWeight: 700, minWidth: 32, textAlign: 'right' }}>
                {Math.round(state.bgmVolume * 100)}%
              </span>
            </div>
          </section>

          {/* 2. Pomodoro Ambient Soundscapes */}
          <section className="surface-inset" style={{ padding: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="headphones" size={16} style={{ color: '#0284c7' }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>เสียงบรรยากาศโหมด Pomodoro</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>เล่นอัตโนมัติเมื่อเริ่มโฟกัส (8 แบบ)</div>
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
                  background: state.ambientEnabled ? '#e0f2fe' : '#ffffff',
                  border: `1px solid ${state.ambientEnabled ? '#38bdf8' : 'var(--border-subtle)'}`,
                  color: state.ambientEnabled ? '#0369a1' : 'var(--text-muted)',
                }}
              >
                {state.ambientEnabled ? 'เปิดอยู่' : 'ปิดอยู่'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 7 }}>
              {playableAmbients.map((sound) => {
                const selected = state.ambientSound === sound.id;
                return (
                  <button
                    key={sound.id}
                    onClick={() => onSelectAmbient(sound.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      padding: '9px 10px',
                      borderRadius: 11,
                      textAlign: 'left',
                      background: selected ? '#e0f2fe' : '#ffffff',
                      border: `1px solid ${selected ? '#0284c7' : 'rgba(133,108,72,0.14)'}`,
                    }}
                  >
                    <Icon
                      name={sound.icon}
                      size={15}
                      style={{ color: selected ? '#0284c7' : 'var(--text-muted)', marginTop: 1, flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: selected ? '#0369a1' : 'var(--text-main)' }}>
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
                  background: ambientPreviewing ? '#e0f2fe' : '#ffffff',
                  borderColor: ambientPreviewing ? '#0284c7' : undefined,
                  color: ambientPreviewing ? '#0369a1' : undefined,
                }}
              >
                <Icon name={ambientPreviewing ? 'square' : 'play'} size={12} />
                <span>{timerRunning ? 'กำลังเล่นในโฟกัส' : ambientPreviewing ? 'หยุดลองฟัง' : 'ลองฟังเสียงนี้'}</span>
              </button>

              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(state.ambientVolume * 100)}
                  onChange={(e) => onChangeAmbientVolume(Number(e.target.value) / 100)}
                  className="gold-slider"
                  aria-label="ระดับเสียงบรรยากาศโหมดโฟกัส"
                />
                <span className="tabular-nums" style={{ fontSize: 11, color: '#0284c7', fontWeight: 700, minWidth: 32, textAlign: 'right' }}>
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
              <Icon name={state.sfxEnabled ? 'volume-2' : 'volume-x'} size={16} style={{ color: '#d97706' }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>เสียงเอฟเฟกต์ต่อสู้และแจ้งเตือน (SFX)</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>ร่ายเวทย์, โจมตีบอส, เลเวลอัป และระฆังครบเวลา</div>
              </div>
            </div>
            <button
              onClick={onToggleSfx}
              className="btn-subtle"
              style={{
                padding: '6px 12px',
                fontSize: 11,
                background: state.sfxEnabled ? '#fef3c7' : '#ffffff',
                borderColor: state.sfxEnabled ? '#f59e0b' : undefined,
                color: state.sfxEnabled ? '#b45309' : 'var(--text-muted)',
              }}
            >
              {state.sfxEnabled ? 'เปิด' : 'ปิด'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
