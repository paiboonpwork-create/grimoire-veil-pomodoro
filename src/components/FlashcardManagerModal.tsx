import React, { useMemo, useState } from 'react';
import {
  addCardsToDeck,
  createDeck,
  deleteCardFromStore,
  deleteDeck,
  exportDeckToText,
  getDueCards,
  parseBulkFlashcards,
  updateCardInStore,
  type FlashcardStoreData,
} from '../data/flashcardStore';
import { tRecall, tx } from '../i18n/translations';
import type { AppLanguage, Flashcard } from '../types/game';
import { Icon } from './Icon';

interface FlashcardManagerModalProps {
  open: boolean;
  lang: AppLanguage;
  store: FlashcardStoreData;
  onStoreChange: (next: FlashcardStoreData) => void;
  onStartDeckDuel: (deckId: string) => void;
  onClose: () => void;
}

export const FlashcardManagerModal: React.FC<FlashcardManagerModalProps> = ({
  open,
  lang,
  store,
  onStoreChange,
  onStartDeckDuel,
  onClose,
}) => {
  const [selectedDeckId, setSelectedDeckId] = useState<string>(() => store.decks[0]?.id || '');
  const [subTab, setSubTab] = useState<'import' | 'cards' | 'export'>('import');
  const [newDeckName, setNewDeckName] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);

  const activeDeckId = store.decks.some((d) => d.id === selectedDeckId)
    ? selectedDeckId
    : store.decks[0]?.id || '';

  const deckCards = useMemo(
    () => store.cards.filter((c) => c.deckId === activeDeckId),
    [store.cards, activeDeckId]
  );

  const parsed = useMemo(() => parseBulkFlashcards(bulkText), [bulkText]);
  const exportText = useMemo(() => exportDeckToText(deckCards), [deckCards]);

  if (!open) return null;

  const handleCreateDeck = () => {
    const trimmed = newDeckName.trim();
    if (!trimmed) return;
    const { store: next, deck } = createDeck(store, trimmed);
    onStoreChange(next);
    setSelectedDeckId(deck.id);
    setNewDeckName('');
  };

  const handleDeleteDeck = (deckId: string) => {
    if (store.decks.length <= 1) return;
    const next = deleteDeck(store, deckId);
    onStoreChange(next);
    setSelectedDeckId(next.decks[0]?.id || '');
  };

  const handleImport = () => {
    if (!activeDeckId || parsed.cards.length === 0) return;
    const next = addCardsToDeck(store, activeDeckId, parsed.cards);
    onStoreChange(next);
    setBulkText('');
    setSubTab('cards');
  };

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 1800);
    } catch {
      // ignore clipboard fallback
    }
  };

  const handleSaveEdit = () => {
    if (!editingCard || !editingCard.front.trim() || !editingCard.back.trim()) return;
    const next = updateCardInStore(store, {
      ...editingCard,
      front: editingCard.front.trim(),
      back: editingCard.back.trim(),
      explanation: editingCard.explanation?.trim() || undefined,
    });
    onStoreChange(next);
    setEditingCard(null);
  };

  return (
    <div
      className="modal-backdrop"
      style={{
        zIndex: 90,
        paddingTop: 'calc(12px + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div
        className="surface-card"
        style={{
          width: '100%',
          maxWidth: 520,
          maxHeight: '90dvh',
          display: 'flex',
          flexDirection: 'column',
          padding: 16,
          gap: 12,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="book-open" size={18} style={{ color: '#c084fc' }} />
            <h3 className="font-display" style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>
              {tRecall(lang, 'managerTitle')}
            </h3>
          </div>
          <button
            className="btn-subtle"
            style={{ padding: '5px 10px', fontSize: 12, borderRadius: 10 }}
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Flat 1-Level Deck Bar + New Deck Input */}
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            type="text"
            value={newDeckName}
            onChange={(e) => setNewDeckName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateDeck()}
            placeholder={tRecall(lang, 'newDeckPlaceholder')}
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
              fontSize: 12,
            }}
          />
          <button
            className="btn-primary"
            style={{ padding: '8px 12px', borderRadius: 10, fontSize: 11.5, whiteSpace: 'nowrap' }}
            onClick={handleCreateDeck}
          >
            {tRecall(lang, 'createDeckBtn')}
          </button>
        </div>

        {/* Horizontal Deck Selector Chips */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
          {store.decks.map((d) => {
            const isSel = d.id === activeDeckId;
            const total = store.cards.filter((c) => c.deckId === d.id).length;
            const due = getDueCards(store.cards, d.id).length;
            return (
              <div
                key={d.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '6px 10px',
                  borderRadius: 10,
                  border: isSel ? '1.5px solid #a855f7' : '1px solid var(--border-subtle)',
                  background: isSel ? 'rgba(168, 85, 247, 0.16)' : 'var(--bg-subtle)',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
                onClick={() => setSelectedDeckId(d.id)}
              >
                <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--text-primary)' }}>{d.name}</span>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '1px 5px',
                    borderRadius: 999,
                    background: due > 0 ? 'var(--chip-gold-bg)' : 'var(--bg-surface)',
                    color: due > 0 ? 'var(--chip-gold-text)' : 'var(--text-muted)',
                  }}
                >
                  {due}/{total}
                </span>
                {store.decks.length > 1 && isSel && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteDeck(d.id);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#f87171',
                      fontSize: 11,
                      fontWeight: 900,
                      padding: '0 2px',
                      cursor: 'pointer',
                    }}
                    title={tRecall(lang, 'deleteBtn')}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Sub-Tabs */}
        <div className="segmented-bar" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <button
            className={`segmented-btn ${subTab === 'import' ? 'active' : ''}`}
            style={{ fontSize: 11, padding: '7px 4px' }}
            onClick={() => setSubTab('import')}
          >
            {tRecall(lang, 'bulkImportTab')}
          </button>
          <button
            className={`segmented-btn ${subTab === 'cards' ? 'active' : ''}`}
            style={{ fontSize: 11, padding: '7px 4px' }}
            onClick={() => setSubTab('cards')}
          >
            {tRecall(lang, 'cardListTab')} ({deckCards.length})
          </button>
          <button
            className={`segmented-btn ${subTab === 'export' ? 'active' : ''}`}
            style={{ fontSize: 11, padding: '7px 4px' }}
            onClick={() => setSubTab('export')}
          >
            {tRecall(lang, 'exportTab')}
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
          {subTab === 'import' && (
            <>
              <p style={{ margin: 0, fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {tRecall(lang, 'bulkFormatHint')}
              </p>
              <textarea
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={tRecall(lang, 'bulkPlaceholder')}
                rows={8}
                style={{
                  width: '100%',
                  padding: 10,
                  borderRadius: 12,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                  fontSize: 12,
                  lineHeight: 1.5,
                  resize: 'vertical',
                  fontFamily: 'inherit',
                }}
              />

              {/* Live Parsed Preview Badge */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: parsed.cards.length > 0 ? 'rgba(16, 185, 129, 0.16)' : 'var(--bg-subtle)',
                      color: parsed.cards.length > 0 ? '#34d399' : 'var(--text-muted)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {parsed.mcqCount} {tRecall(lang, 'mcqTag')} • {parsed.flashcardCount} {tRecall(lang, 'flashcardTag')}
                  </span>
                  {parsed.skippedLines.length > 0 && (
                    <span
                      className="tabular-nums"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: 'rgba(239, 68, 68, 0.15)',
                        color: '#f87171',
                      }}
                    >
                      ⚠ {tRecall(lang, 'skippedLinesLabel')}: {parsed.skippedLines.length}
                    </span>
                  )}
                </div>

                <button
                  className="btn-primary"
                  disabled={parsed.cards.length === 0 || !activeDeckId}
                  onClick={handleImport}
                  style={{
                    padding: '9px 14px',
                    borderRadius: 11,
                    fontSize: 12,
                    opacity: parsed.cards.length === 0 ? 0.45 : 1,
                  }}
                >
                  {tRecall(lang, 'importToDeckBtn')} ({parsed.cards.length})
                </button>
              </div>

              {parsed.skippedLines.length > 0 && (
                <div
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    fontSize: 10.5,
                    color: '#fca5a5',
                    maxHeight: 90,
                    overflowY: 'auto',
                  }}
                >
                  {parsed.skippedLines.slice(0, 6).map((s) => (
                    <div key={s.lineNumber} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      L{s.lineNumber}: {s.text}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {subTab === 'cards' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {editingCard && (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: 'rgba(168, 85, 247, 0.12)',
                    border: '1.5px solid #a855f7',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <input
                    type="text"
                    value={editingCard.front}
                    onChange={(e) => setEditingCard({ ...editingCard, front: e.target.value })}
                    placeholder={tRecall(lang, 'frontInputLabel')}
                    style={{
                      padding: '7px 9px',
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      fontSize: 12,
                    }}
                  />
                  <input
                    type="text"
                    value={editingCard.back}
                    onChange={(e) => setEditingCard({ ...editingCard, back: e.target.value })}
                    placeholder={tRecall(lang, 'backInputLabel')}
                    style={{
                      padding: '7px 9px',
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      fontSize: 12,
                    }}
                  />
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button className="btn-subtle" style={{ fontSize: 11, padding: '5px 10px' }} onClick={() => setEditingCard(null)}>
                      {tRecall(lang, 'cancelBtn')}
                    </button>
                    <button className="btn-primary" style={{ fontSize: 11, padding: '5px 12px' }} onClick={handleSaveEdit}>
                      {tRecall(lang, 'saveBtn')}
                    </button>
                  </div>
                </div>
              )}

              {deckCards.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                  {tRecall(lang, 'noCardsHint')}
                </div>
              ) : (
                deckCards.map((c) => {
                  const isMcq = Boolean(c.choices && c.choices.length === 4);
                  return (
                    <div
                      key={c.id}
                      style={{
                        padding: '9px 11px',
                        borderRadius: 11,
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <span
                            style={{
                              fontSize: 9.5,
                              fontWeight: 800,
                              padding: '1px 6px',
                              borderRadius: 999,
                              background: isMcq ? 'rgba(56, 189, 248, 0.16)' : 'rgba(168, 85, 247, 0.16)',
                              color: isMcq ? '#38bdf8' : '#c084fc',
                            }}
                          >
                            {isMcq ? tRecall(lang, 'mcqTag') : tRecall(lang, 'flashcardTag')}
                          </span>
                          <span className="tabular-nums" style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                            {tRecall(lang, 'boxLabel')} {c.box} · 🔥{c.streak}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            onClick={() => setEditingCard(c)}
                            style={{ background: 'transparent', border: 'none', color: '#38bdf8', fontSize: 10.5, fontWeight: 800, cursor: 'pointer' }}
                          >
                            {tRecall(lang, 'editBtn')}
                          </button>
                          <button
                            onClick={() => onStoreChange(deleteCardFromStore(store, c.id))}
                            style={{ background: 'transparent', border: 'none', color: '#f87171', fontSize: 10.5, fontWeight: 800, cursor: 'pointer' }}
                          >
                            {tRecall(lang, 'deleteBtn')}
                          </button>
                        </div>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{c.front}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>→ {c.back}</div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {subTab === 'export' && (
            <>
              <textarea
                readOnly
                value={exportText}
                rows={8}
                style={{
                  width: '100%',
                  padding: 10,
                  borderRadius: 12,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                  fontSize: 11.5,
                  lineHeight: 1.45,
                  fontFamily: 'monospace',
                }}
              />
              <button
                className="btn-primary"
                style={{ padding: '9px 14px', borderRadius: 11, fontSize: 12 }}
                onClick={() => void handleCopyExport()}
              >
                {copiedMsg ? `✓ ${tRecall(lang, 'copiedToast')}` : tRecall(lang, 'copyExportBtn')}
              </button>
            </>
          )}
        </div>

        {/* Footer quick duel button for selected deck */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 4, borderTop: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
            {tx(lang, `สำรับนี้มี ${deckCards.length} การ์ด`, `${deckCards.length} cards in deck`)}
          </span>
          <button
            className="btn-primary"
            disabled={deckCards.length === 0}
            style={{ padding: '8px 14px', borderRadius: 11, fontSize: 12, opacity: deckCards.length === 0 ? 0.45 : 1 }}
            onClick={() => {
              onClose();
              onStartDeckDuel(activeDeckId);
            }}
          >
            ⚔️ {tRecall(lang, 'freeDuelBtn')}
          </button>
        </div>
      </div>
    </div>
  );
};
