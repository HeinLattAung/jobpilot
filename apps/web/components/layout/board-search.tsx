'use client';

import { createContext, useContext, useState } from 'react';

const BoardSearchContext = createContext<{ query: string; setQuery: (query: string) => void }>({
  query: '',
  setQuery: () => undefined,
});

/** Keeps the board's filter text while the user opens a job and comes back. */
export function BoardSearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState('');
  return <BoardSearchContext value={{ query, setQuery }}>{children}</BoardSearchContext>;
}

export const useBoardSearch = () => useContext(BoardSearchContext);
