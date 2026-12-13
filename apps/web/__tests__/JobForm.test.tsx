import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { JobForm } from '@/components/job/JobForm';

const description = 'We are looking for a developer who knows React. '.repeat(3).trim();

function setup() {
  const onSubmit = vi.fn();
  render(<JobForm pending={false} onSubmit={onSubmit} onCancel={vi.fn()} />);
  const submit = () => userEvent.click(screen.getByRole('button', { name: 'Add job' }));
  return { onSubmit, submit };
}

describe('JobForm', () => {
  it('explains what is missing and does not submit', async () => {
    const { onSubmit, submit } = setup();
    await userEvent.type(screen.getByLabelText(/Job description/), 'Too short');
    await userEvent.type(screen.getByLabelText('Link'), 'javascript:alert(1)');
    await submit();
    expect(screen.getByText('Company is required')).toBeInTheDocument();
    expect(screen.getByText('Job title is required')).toBeInTheDocument();
    expect(screen.getByText(/at least 100 characters/)).toBeInTheDocument();
    expect(screen.getByText(/starts with https/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Company/)).toBeInvalid();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits clean values', async () => {
    const { onSubmit, submit } = setup();
    await userEvent.type(screen.getByLabelText(/Company/), ' Acme ');
    await userEvent.type(screen.getByLabelText(/Job title/), 'Developer');
    await userEvent.click(screen.getByLabelText(/Job description/));
    await userEvent.paste(description);
    await submit();
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      company: 'Acme',
      title: 'Developer',
      description,
      url: null,
      location: null,
      salary: null,
      status: 'SAVED',
    });
  });
});
