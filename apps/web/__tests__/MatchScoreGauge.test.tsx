import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MatchScoreGauge } from '@/components/analysis/MatchScoreGauge';

describe('MatchScoreGauge', () => {
  it.each([
    [100, 'success', 'Strong match'],
    [60, 'warning', 'Partial match'],
    [0, 'danger', 'Weak match'],
  ])('fills the dial to %i in the %s colour and says "%s"', (score, level, verdict) => {
    render(<MatchScoreGauge score={score} />);
    expect(screen.getByRole('img', { name: `Match score ${score} out of 100` })).toHaveAttribute(
      'data-level',
      level,
    );
    expect(screen.getByTestId('gauge-fill')).toHaveAttribute('stroke-dasharray', `${score} 100`);
    expect(screen.getByText(verdict)).toBeInTheDocument();
  });
});
