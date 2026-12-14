import { SEARCH_COUNTRIES, type SearchCountry } from '@jobpilot/shared';

/** Company sites often write only the city. */
const CITIES: Partial<Record<SearchCountry, string[]>> = {
  TH: ['Bangkok', 'Phuket', 'Chiang Mai', 'Pattaya'],
  MY: ['Kuala Lumpur', 'Selangor', 'Penang'],
  VN: ['Ho Chi Minh', 'Hanoi'],
  ID: ['Jakarta', 'Bali'],
  PH: ['Manila', 'Makati', 'Taguig', 'Cebu'],
  MM: ['Yangon'],
  JP: ['Tokyo', 'Osaka'],
  KR: ['Seoul', 'Korea'],
  IN: ['Bangalore', 'Bengaluru', 'Mumbai', 'Gurgaon', 'Gurugram', 'Delhi', 'Hyderabad', 'Pune'],
  AU: ['Sydney', 'Melbourne'],
  AE: ['Dubai', 'Abu Dhabi', 'UAE'],
  GB: ['London', 'UK'],
  IE: ['Dublin'],
  DE: ['Berlin', 'Munich'],
  NL: ['Amsterdam'],
  FR: ['Paris'],
  ES: ['Madrid', 'Barcelona'],
  PT: ['Lisbon'],
  PL: ['Warsaw'],
  SE: ['Stockholm'],
  CH: ['Zurich'],
  US: ['USA', 'US', 'New York', 'San Francisco', 'Seattle', 'Chicago'],
  CA: ['Toronto', 'Vancouver'],
};

/** Whether a written location is in the country. Without a country, every place is fine. */
export function isIn(country: SearchCountry | undefined, location: string): boolean {
  if (!country) return true;
  const names = [SEARCH_COUNTRIES[country], ...(CITIES[country] ?? [])];
  return new RegExp(`\\b(?:${names.join('|')})\\b`, 'i').test(location);
}
