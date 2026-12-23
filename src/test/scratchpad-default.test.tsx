import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Scratchpad } from '@/components/training/Scratchpad';
import { emptyDrawing } from '@/components/training/scratchpad-model';

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
describe('Scratchpad initial visibility', () => {
  it('starts closed on each question and opens/closes only when requested', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const onChange = vi.fn();
    const view = render(<Scratchpad key="question-one" drawing={emptyDrawing()} onChange={onChange}/>);
    expect(screen.queryByTestId('scratchpad-canvas')).toBeNull();
    expect(screen.getByRole('button', { name: 'إظهار المسودة' })).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'إظهار المسودة' }));
    expect(screen.getByTestId('scratchpad-canvas')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'إخفاء المسودة' }));
    expect(screen.queryByTestId('scratchpad-canvas')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'إظهار المسودة' }));
    view.rerender(<Scratchpad key="question-two" drawing={emptyDrawing()} onChange={onChange}/>);
    expect(screen.queryByTestId('scratchpad-canvas')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });
});