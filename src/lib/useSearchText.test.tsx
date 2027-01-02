import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Link, MemoryRouter, useLocation } from 'react-router-dom';
import { useSearchText } from './useSearchText';

function Box() {
  const [text, type] = useSearchText(['in']);
  return <><input aria-label="q" value={text} onChange={(e) => type(e.target.value)} /><p>{useLocation().search}</p><Link to="?q=rag">rag</Link></>;
}
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

it('keeps every letter, and the address follows after a pause', () => {
  const { container } = render(<MemoryRouter initialEntries={['/search?q=a&in=lab']}><Box /></MemoryRouter>);
  const box = screen.getByLabelText<HTMLInputElement>('q');
  for (const value of ['ag', 'age', 'agen', 'agent']) fireEvent.change(box, { target: { value } });
  expect(box.value).toBe('agent');
  expect(container.querySelector('p')!.textContent).toBe('?q=a&in=lab');
  act(() => { vi.advanceTimersByTime(300); });
  expect(container.querySelector('p')!.textContent).toBe('?q=agent');
  expect(box.value).toBe('agent');
  fireEvent.click(screen.getByText('rag'));
  expect(box.value).toBe('rag');
});
