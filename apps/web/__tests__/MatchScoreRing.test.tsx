import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MatchScoreRing } from '@/components/analysis/MatchScoreRing';

describe('MatchScoreRing', () => {
  it.each([
    [100, 'success'],
    [60, 'warning'],
    [0, 'danger'],
  ])('fills the ring to %i%% in the %s colour', (score, level) => {
    const { container } = render(<MatchScoreRing score={score} />);
    const ring = screen.getByRole('img', { name: `Match score ${score} out of 100` });
    expect(ring).toHaveAttribute('data-level', level);
    const [filled, total] = (container.querySelectorAll('circle')[1] as SVGElement)
      .getAttribute('stroke-dasharray')!
      .split(' ')
      .map(Number);
    expect((filled! / total!) * 100).toBeCloseTo(score);
  });
});
