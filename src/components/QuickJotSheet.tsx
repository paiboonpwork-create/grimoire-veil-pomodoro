import React, { useState } from 'react';
import { addCardsToDeck, type FlashcardStoreData } from '../data/flashcardStore';
import { tRecall } from '../i18n/translations';
import type { AppLanguage } from '../types/game';
import { Icon } from './Icon';

interface QuickJotSheetProps {
  open: boolean;
  lang: AppLanguage;
  store: FlashcardStoreData;
  onStoreChange: (next: FlashcardStoreData) => void;
  onSaved?: () => void;
  onClose: () => void;
}

export const QuickJotSheet: React.FC<QuickJotSheetProps> = ({
  open,
  lang,
  store,
  onStoreChange,
  onSaved,
  onClose,
}) => {
  const [deckId, setDeckId] = useState<string>(() => store.decks[0]?.id || '');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');

  if (!open) return null;

  const targetDeckId = store.decks.some((d) => d.id === deckId) ? deckId : store.decks[0]?.id || '';
  const canSave = Boolean(targetDeckId && front.trim() && back.trim());

  const handleSave = () => {
    if (!canSave) return;
    const next = addCardsToDeck(store, targetDeckId, [{ front: front.trim(), back: back.trim() }]);
    onStoreChange(next);
    setFront('');
    setBack('');
    onSaved?.();
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 110,
        background: 'rgba(8, 6, 18, 0.62)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        className="surface-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 520,
          maxHeight: 'calc(100dvh - 16px - env(safe-area-inset-top, 0px))',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          borderRadius: '20px 20px 0 0',
          padding: '16px 18px calc(18px + env(safe-area-inset-bottom, 0px))',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          boxShadow: '0 -12px 36px rgba(0, 0, 0, 0.45)',
        }}
      >
        {/* Drag Handle */}
        <div style={{ width: 40, height: 4, borderRadius: 999, background: 'var(--border-subtle)', alignSelf: 'center' }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="sparkles" size={16} style={{ color: '#fbbf24' }} />
            <div>
              <h3 className="font-display" style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                {tRecall(lang, 'quickJotTitle')}
              </h3>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{tRecall(lang, 'quickJotSubtitle')}</div>
            </div>
          </div>
          <button className="btn-subtle" style={{ padding: '4px 9px', fontSize: 12, borderRadius: 9 }} onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Deck Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)' }}>
            {tRecall(lang, 'deckSelectLabel')}
          </label>
          <select
            value={targetDeckId}
            onChange={(e) => setDeckId(e.target.value)}
            style={{
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            {store.decks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Front / Question */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)' }}>
            {tRecall(lang, 'frontInputLabel')}
          </label>
          <textarea
            value={front}
            onChange={(e) => setFront(e.target.value)}
            rows={2}
            style={{
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
              fontSize: 13,
              fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Back / Answer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)' }}>
            {tRecall(lang, 'backInputLabel')}
          </label>
          <textarea
            value={back}
            onChange={(e) => setBack(e.target.value)}
            rows={2}
            style={{
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
              fontSize: 13,
              fontFamily: 'inherit',
            }}
          />
        </div>

        <button
          className="btn-primary"
          disabled={!canSave}
          onClick={handleSave}
          style={{
            padding: '11px 16px',
            borderRadius: 12,
            fontSize: 13,
            fontWeight: 800,
            opacity: canSave ? 1 : 0.45,
          }}
        >
          ✦ {tRecall(lang, 'saveCardBtn')}
        </button>
      </div>
    </div>
  );
};
