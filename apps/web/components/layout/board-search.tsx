'use client';

import { createContext, useContext, useState } from 'react';

const BoardSearchContext = createContext<{ query: string; setQuery: (query: string) => void }>({
  query: '',
  setQuery: () => undefined,
});

/** Shares the top bar's search text with the board, and keeps it while the user opens a job. */
export function BoardSearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState('');
  return <BoardSearchContext value={{ query, setQuery }}>{children}</BoardSearchContext>;
}

export const useBoardSearch = () => useContext(BoardSearchContext);
