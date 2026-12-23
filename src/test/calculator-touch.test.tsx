import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ScientificCalculator } from '@/components/training/ScientificCalculator';

afterEach(cleanup);

describe('Calculator touch-only entry', () => {
  it('keeps the screen read-only without a device keyboard and calculates using its buttons', async () => {
    render(<ScientificCalculator/>);
    fireEvent.click(screen.getByRole('button', { name: /الحاسبة العلمية/ }));
    const display = screen.getByRole('textbox', { name: 'عملية الحاسبة' });
    expect(display).toHaveAttribute('readonly');
    expect(display).toHaveAttribute('inputmode', 'none');
    for (const key of ['5', '×', '5']) {
      fireEvent.click(screen.getByRole('button', { name: key }));
      await waitFor(() => expect(display).toHaveFocus());
    }
    expect(display).toHaveValue('5×5');
    fireEvent.click(screen.getByRole('button', { name: 'يساوي' }));
    expect(screen.getByLabelText('نتيجة الحاسبة')).toHaveTextContent('25');
  });
});