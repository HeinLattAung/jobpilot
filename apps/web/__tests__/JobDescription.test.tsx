import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { JobDescription } from '@/components/job/JobDescription';

describe('JobDescription', () => {
  it('turns dashes into lists with headings and keeps the other text', () => {
    render(
      <JobDescription text={'We build shops.\nJoin us.\n\nRequirements\n- React\n* Node.js'} />,
    );
    expect(screen.getByText(/We build shops\.\s+Join us\./)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Requirements' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'React',
      'Node.js',
    ]);
  });
});
