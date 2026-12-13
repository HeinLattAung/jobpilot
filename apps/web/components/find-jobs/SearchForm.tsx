'use client';

import { useState } from 'react';
import {
  isSearchCountry,
  JOB_SEARCH_LIMITS,
  SEARCH_COUNTRIES,
  type SearchCountry,
} from '@jobpilot/shared';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const ANY = 'ANY';

interface SearchFormProps {
  query: string;
  country: SearchCountry | null;
  onSearch: (query: string, country: SearchCountry | null) => void;
}

export function SearchForm({ query, country, onSearch }: SearchFormProps) {
  const [text, setText] = useState(query);
  const [place, setPlace] = useState<SearchCountry | null>(country);

  return (
    <form
      role="search"
      className="glass grid gap-3 p-3 sm:grid-cols-[minmax(0,1fr)_13rem_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(text.trim(), place);
      }}
    >
      <Input
        type="search"
        aria-label="Job title or skill"
        placeholder="Job title or skill"
        required
        minLength={JOB_SEARCH_LIMITS.queryMin}
        maxLength={JOB_SEARCH_LIMITS.queryMax}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <Select
        value={place ?? ANY}
        onValueChange={(value) => {
          const next = isSearchCountry(value) ? value : null;
          setPlace(next);
          // With a search on screen, a new country applies at once.
          if (query && text.trim() === query) onSearch(query, next);
        }}
      >
        <SelectTrigger aria-label="Country" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>Any country</SelectItem>
          {Object.entries(SEARCH_COUNTRIES).map(([code, name]) => (
            <SelectItem key={code} value={code}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit">
        <Search aria-hidden /> Search
      </Button>
    </form>
  );
}
