"""
GritX Evaluation Suite — BM25 Keyword Search Engine (Mode A).

Implements Okapi BM25 ranking across problem catalog fields:
- Title (weighted)
- Patterns / Tags (weighted)
- Description (standard)
- Difficulty / Platform metadata

Provides sub-millisecond keyword retrieval with zero external dependencies.
"""
import re
import math
import json
import sqlite3
from collections import Counter
from pathlib import Path
from typing import List, Dict, Optional, Tuple, Sequence, Any


def tokenize(text: str) -> List[str]:
    """Tokenizes text into lowercase alphanumeric terms."""
    if not text:
        return []
    return [w.lower() for w in re.findall(r"\b[a-zA-Z0-9_-]+\b", str(text)) if len(w) > 1]


class BM25Index:
    """
    Okapi BM25 Index for the GritX problem catalog.
    """

    def __init__(
        self,
        problems: Sequence[Dict[str, Any]],
        k1: float = 1.5,
        b: float = 0.75,
        title_boost: int = 3,
        pattern_boost: int = 2,
    ):
        self.k1 = k1
        self.b = b
        self.title_boost = title_boost
        self.pattern_boost = pattern_boost

        self.problems: List[Dict[str, Any]] = list(problems)
        self.N = len(self.problems)

        # Build tokenized documents
        self.doc_tokens: List[List[str]] = []
        for prob in self.problems:
            t_toks = tokenize(prob.get("title", "")) * self.title_boost

            raw_patterns = prob.get("patterns", [])
            if isinstance(raw_patterns, str):
                try:
                    raw_patterns = json.loads(raw_patterns)
                except Exception:
                    raw_patterns = [raw_patterns]
            if isinstance(raw_patterns, list):
                pat_str = " ".join(str(p) for p in raw_patterns)
            else:
                pat_str = str(raw_patterns)
            p_toks = tokenize(pat_str) * self.pattern_boost

            d_toks = tokenize(prob.get("description", ""))
            
            combined = t_toks + p_toks + d_toks
            self.doc_tokens.append(combined)

        self.doc_lens = [len(toks) for toks in self.doc_tokens]
        self.avgdl = (sum(self.doc_lens) / self.N) if self.N > 0 else 1.0

        # Calculate document frequencies
        self.doc_freqs: Counter = Counter()
        for toks in self.doc_tokens:
            for term in set(toks):
                self.doc_freqs[term] += 1

        # Calculate Okapi BM25 IDF: ln((N - df + 0.5) / (df + 0.5) + 1.0)
        self.idf: Dict[str, float] = {}
        for term, df in self.doc_freqs.items():
            self.idf[term] = math.log((self.N - df + 0.5) / (df + 0.5) + 1.0)

        # Inverted index: term -> list of (doc_index, term_frequency)
        self.inv_index: Dict[str, List[Tuple[int, int]]] = {}
        for idx, toks in enumerate(self.doc_tokens):
            term_counts = Counter(toks)
            for term, count in term_counts.items():
                if term not in self.inv_index:
                    self.inv_index[term] = []
                self.inv_index[term].append((idx, count))

    @classmethod
    def from_problems_json(cls, json_path: str | Path, **kwargs) -> "BM25Index":
        """Instantiates index directly from problems.json catalog."""
        p = Path(json_path)
        with open(p, "r", encoding="utf-8") as f:
            data = json.load(f)
        return cls(data, **kwargs)

    @classmethod
    def from_sqlite_db(cls, db_path: str | Path, **kwargs) -> "BM25Index":
        """Instantiates index directly from SQLite problems table."""
        conn = sqlite3.connect(str(db_path))
        conn.row_factory = sqlite3.Row
        rows = conn.execute(
            "SELECT id, title, difficulty, patterns, description, platform, url FROM problems"
        ).fetchall()
        problems = [dict(r) for r in rows]
        conn.close()
        return cls(problems, **kwargs)

    def search(
        self,
        query: str,
        patterns: Optional[Sequence[str]] = None,
        top_k: int = 25,
    ) -> List[Dict[str, Any]]:
        """
        Searches catalog using Okapi BM25 scoring.

        Args:
            query: Problem description / instructor query text.
            patterns: Optional list of pattern tags.
            top_k: Number of candidates to retrieve.

        Returns:
            List of candidate dictionaries ordered descending by BM25 score.
        """
        if self.N == 0:
            return []

        # Tokenize query
        q_toks = tokenize(query)
        if patterns:
            pat_str = " ".join(str(p) for p in patterns)
            q_toks.extend(tokenize(pat_str) * self.pattern_boost)

        if not q_toks:
            # Fallback if query has no valid tokens
            return [
                {
                    "problem_id": p.get("id"),
                    "title": p.get("title"),
                    "difficulty": p.get("difficulty", "Medium"),
                    "platform": p.get("platform", "LeetCode"),
                    "score": 0.0,
                    "patterns": p.get("patterns", []),
                    "description": p.get("description", ""),
                    "url": p.get("url", ""),
                }
                for p in self.problems[:top_k]
            ]

        q_counts = Counter(q_toks)
        scores: Dict[int, float] = {}

        for term, q_weight in q_counts.items():
            postings = self.inv_index.get(term)
            if not postings:
                continue

            term_idf = self.idf.get(term, 0.0)
            if term_idf <= 0.0:
                continue

            for doc_idx, tf in postings:
                dl = self.doc_lens[doc_idx]
                denominator = tf + self.k1 * (1.0 - self.b + self.b * (dl / self.avgdl))
                s = term_idf * (tf * (self.k1 + 1.0) / denominator) * (1.0 + 0.1 * (q_weight - 1))
                scores[doc_idx] = scores.get(doc_idx, 0.0) + s

        # Sort candidate indices by score descending
        sorted_candidates = sorted(scores.items(), key=lambda x: x[1], reverse=True)[:top_k]

        results = []
        for doc_idx, score in sorted_candidates:
            p = self.problems[doc_idx]
            pats = p.get("patterns", [])
            if isinstance(pats, str):
                try:
                    pats = json.loads(pats)
                except Exception:
                    pats = []

            results.append({
                "problem_id": p.get("id"),
                "title": p.get("title"),
                "difficulty": p.get("difficulty", "Medium"),
                "platform": p.get("platform", "LeetCode"),
                "score": round(score, 4),
                "patterns": pats,
                "description": p.get("description", ""),
                "url": p.get("url", ""),
            })

        return results
