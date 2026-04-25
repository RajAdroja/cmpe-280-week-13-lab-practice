/**
 * useRAGQuery.ts — CMPE 280 Week 13, Part 2
 *
 * Custom React hook implementing a minimal RAG (Retrieval-Augmented Generation) pipeline.
 *
 * Pipeline stages:
 *  1. EMBED  — tokenize/normalize the user query
 *  2. RETRIEVE — score KB entries by keyword overlap (BM25-inspired)
 *  3. RANK  — return top-k most relevant entries
 *  4. GENERATE — format an answer from the top entry with citations
 *
 * Extended per lab instructions:
 *  - "Who founded SJSU?" → retrieves founder entry ✓
 *  - "When was SJSU founded?" / "1857" → retrieves new KB entry ✓
 *  - Returns clickable citations ✓
 *  - Confidence score returned per answer ✓ (stretch)
 *  - isMedical flag propagated for Part 3 guardrail ✓
 *
 * IMPORTANT: In a real production RAG system you would use:
 *  - A vector embedding model (e.g., text-embedding-ada-002)
 *  - A vector database (e.g., Pinecone, Weaviate, pgvector)
 *  - An LLM for answer synthesis (e.g., GPT-4, Gemini)
 * This demo uses keyword matching for educational clarity.
 */

import { useState, useCallback } from 'react';
import knowledgeBase, { KBEntry, Citation } from '../data/knowledgeBase';

/* ---- Types ---- */
export interface RAGResult {
  answer: string;
  citations: Citation[];
  confidence: number;
  matchedEntry: KBEntry | null;
  isMedical: boolean;
  query: string;
  duration: number; // ms
}

export interface RAGState {
  result: RAGResult | null;
  isLoading: boolean;
  error: string | null;
  history: Array<{ query: string; result: RAGResult; timestamp: Date }>;
}

/* ---- Tokenize a query into normalized terms ---- */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 1);
}

/* ---- Score an entry against query tokens (BM25-inspired keyword matching) ---- */
function scoreEntry(entry: KBEntry, queryTokens: string[]): number {
  let score = 0;
  const queryStr = queryTokens.join(' ');

  for (const keyword of entry.keywords) {
    const kwTokens = tokenize(keyword);
    for (const qt of queryTokens) {
      // Exact keyword token match
      if (kwTokens.includes(qt)) {
        score += 2;
      }
      // Partial keyword match
      if (keyword.toLowerCase().includes(qt) || qt.includes(keyword.toLowerCase())) {
        score += 1;
      }
    }
  }

  // Bonus: question tokens match
  const questionTokens = tokenize(entry.question);
  for (const qt of queryTokens) {
    if (questionTokens.includes(qt)) score += 1.5;
  }

  // Bonus: tag match
  for (const tag of entry.tags) {
    if (queryStr.includes(tag)) score += 1;
  }

  return score;
}

/* ---- Retrieve top-k entries ---- */
function retrieve(query: string, topK = 1): { entry: KBEntry; score: number }[] {
  const tokens = tokenize(query);
  const scored = knowledgeBase.map(entry => ({
    entry,
    score: scoreEntry(entry, tokens),
  }));
  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

/* ---- Simulate async retrieval latency (educational realism) ---- */
function simulateLatency(): Promise<void> {
  const ms = 400 + Math.random() * 800; // 400–1200ms
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* ---- Main hook ---- */
export function useRAGQuery() {
  const [state, setState] = useState<RAGState>({
    result: null,
    isLoading: false,
    error: null,
    history: [],
  });

  const query = useCallback(async (userQuery: string): Promise<void> => {
    if (!userQuery.trim()) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    const start = Date.now();

    try {
      // Stage 1: Embed (normalize)
      const normalizedQuery = userQuery.trim();

      // Stage 2 & 3: Retrieve + Rank
      await simulateLatency(); // simulate vector DB round-trip
      const results = retrieve(normalizedQuery, 3);

      const duration = Date.now() - start;

      if (results.length === 0 || results[0].score === 0) {
        // No relevant entry found → graceful fallback
        const fallbackResult: RAGResult = {
          answer:
            "I'm sorry, I don't have information about that in my current knowledge base. For general SJSU inquiries, please visit [sjsu.edu](https://www.sjsu.edu) or contact the SJSU help desk at (408) 924-1000.",
          citations: [],
          confidence: 0,
          matchedEntry: null,
          isMedical: false,
          query: normalizedQuery,
          duration,
        };
        setState(prev => ({
          ...prev,
          isLoading: false,
          result: fallbackResult,
          history: [
            { query: normalizedQuery, result: fallbackResult, timestamp: new Date() },
            ...prev.history,
          ],
        }));
        return;
      }

      // Stage 4: Generate answer from top match
      const top = results[0];
      const ragResult: RAGResult = {
        answer: top.entry.answer,
        citations: top.entry.citations,
        confidence: Math.min(top.entry.confidence, top.score / 10 + 0.5),
        matchedEntry: top.entry,
        isMedical: top.entry.isMedical ?? false,
        query: normalizedQuery,
        duration,
      };

      setState(prev => ({
        ...prev,
        isLoading: false,
        result: ragResult,
        history: [
          { query: normalizedQuery, result: ragResult, timestamp: new Date() },
          ...prev.history,
        ],
      }));
    } catch (err) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'An error occurred while retrieving the answer. Please try again.',
      }));
    }
  }, []);

  const clearResult = useCallback(() => {
    setState(prev => ({ ...prev, result: null, error: null }));
  }, []);

  const clearHistory = useCallback(() => {
    setState(prev => ({ ...prev, history: [] }));
  }, []);

  return { ...state, query, clearResult, clearHistory };
}
