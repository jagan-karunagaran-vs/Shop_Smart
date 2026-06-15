import React, { useState } from 'react';
import '../styles/AISearch.css';
import { aiSearch, aiSuggestions } from '../utils/aiSearchHelper.js';

function AISearch({ products, onResults }) {

  const [query, setQuery] = useState('');
  const [resultLabel, setResultLabel] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // ── Run AI search ─────────────────────────────────────────
  const handleSearch = () => {
    if (!query.trim()) return;

    const result = aiSearch(query, products);
    setResultLabel(result.label);
    setHasSearched(true);

    // Send filtered products back to Home page
    if (onResults) onResults(result.products, result.label);
  };

  // ── Run search on Enter key ───────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  // ── Suggestion chip clicked ───────────────────────────────
  const handleChipClick = (suggestion) => {
    setQuery(suggestion);

    const result = aiSearch(suggestion, products);
    setResultLabel(result.label);
    setHasSearched(true);

    if (onResults) onResults(result.products, result.label);
  };

  // ── Clear AI search and reset products ────────────────────
  const handleClear = () => {
    setQuery('');
    setResultLabel('');
    setHasSearched(false);

    // Pass all products back to reset the grid
    if (onResults) onResults(null, '');
  };

  return (
    <div className="ai-search-section">

      {/* ── Header ── */}
      <div className="ai-search-header">
        <span className="ai-search-badge">✨ AI Search</span>
        <span className="ai-search-title">Smart Product Search</span>
        <span className="ai-search-subtitle">
        </span>
      </div>

      {/* ── Input Row ── */}
      <div className="ai-search-input-row">

        <div className="ai-search-input-wrapper">
          <span className="ai-search-icon">🤖</span>
          <input
            type="text"
            className="ai-search-input"
            placeholder='Try "cheap shoes" or "gaming products" or "under 2000"'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              className="ai-search-clear-btn"
              onClick={handleClear}
              type="button"
              aria-label="Clear"
            >
              ✕
            </button>
          )}
        </div>

        <button
          className="ai-search-btn"
          onClick={handleSearch}
          type="button"
        >
          🔍 Search
        </button>

      </div>

      {/* ── Suggestion Chips ── */}
      <div className="ai-suggestions-row">
        <span className="ai-suggestions-label">Try:</span>
        {aiSuggestions.map((suggestion, index) => (
          <button
            key={index}
            className="ai-suggestion-chip"
            onClick={() => handleChipClick(suggestion)}
            type="button"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* ── Result label after search ── */}
      {hasSearched && resultLabel && (
        <div className="ai-result-label">
          ✅ {resultLabel}
          <button
            className="ai-result-clear"
            onClick={handleClear}
            type="button"
          >
            ✕ Clear
          </button>
        </div>
      )}

      {/* ── No results message ── */}
      {hasSearched && !resultLabel && (
        <div className="ai-result-label" style={{ color: '#e53935', background: '#ffebee', borderColor: '#ffcdd2' }}>
          😕 No results found. Try a different search.
          <button
            className="ai-result-clear"
            onClick={handleClear}
            type="button"
          >
            ✕ Clear
          </button>
        </div>
      )}

    </div>
  );
}

export default AISearch;