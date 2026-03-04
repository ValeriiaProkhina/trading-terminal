import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmDialog } from '../../../components/trading/ConfirmDialog';

/**
 * Unit tests for the ConfirmDialog component.
 *
 * ConfirmDialog is a modal confirmation dialog used for destructive actions
 * (e.g. closing orders, deleting items). It supports danger/non-danger modes,
 * custom labels, Escape key dismissal, and backdrop click dismissal.
 */

const defaultProps = {
  open: true,
  title: 'Delete Order',
  message: 'Are you sure you want to delete this order?',
  onConfirm: vi.fn(),
  onCancel: vi.fn(),
};

/** Helper to render ConfirmDialog with merged props. */
function renderDialog(overrides: Partial<Parameters<typeof ConfirmDialog>[0]> = {}) {
  const props = { ...defaultProps, ...overrides };
  return render(<ConfirmDialog {...props} />);
}

describe('ConfirmDialog', () => {
  describe('Visibility', () => {
    it('returns null when open=false', () => {
      const { container } = renderDialog({ open: false });
      expect(container.innerHTML).toBe('');
    });

    it('renders title and message when open=true', () => {
      renderDialog();
      expect(screen.getByText('Delete Order')).toBeInTheDocument();
      expect(screen.getByText('Are you sure you want to delete this order?')).toBeInTheDocument();
    });
  });

  describe('Labels', () => {
    it('shows default "Confirm" and "Cancel" labels', () => {
      renderDialog();
      expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    });

    it('shows custom confirmLabel and cancelLabel', () => {
      renderDialog({ confirmLabel: 'Yes, Delete', cancelLabel: 'Keep It' });
      expect(screen.getByRole('button', { name: 'Yes, Delete' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Keep It' })).toBeInTheDocument();
    });
  });

  describe('Callbacks', () => {
    it('calls onConfirm when confirm button is clicked', () => {
      const onConfirm = vi.fn();
      renderDialog({ onConfirm });

      fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

      expect(onConfirm).toHaveBeenCalledOnce();
    });

    it('calls onCancel when cancel button is clicked', () => {
      const onCancel = vi.fn();
      renderDialog({ onCancel });

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it('calls onCancel when Escape key is pressed', () => {
      const onCancel = vi.fn();
      renderDialog({ onCancel });

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it('calls onCancel when backdrop (overlay) is clicked', () => {
      const onCancel = vi.fn();
      renderDialog({ onCancel });

      // The outer overlay div has the backdrop-blur-sm class and the onClick=onCancel
      const backdrop = document.querySelector('.backdrop-blur-sm')!;
      fireEvent.click(backdrop);

      expect(onCancel).toHaveBeenCalledOnce();
    });

    it('does NOT call onCancel when dialog content is clicked (stopPropagation)', () => {
      const onCancel = vi.fn();
      renderDialog({ onCancel });

      // The inner dialog card with rounded-xl is the content div that stops propagation
      const dialogContent = document.querySelector('.rounded-xl')!;
      fireEvent.click(dialogContent);

      expect(onCancel).not.toHaveBeenCalled();
    });
  });

  describe('Danger mode styling', () => {
    it('applies red-themed classes when danger=true', () => {
      renderDialog({ danger: true });

      // The icon wrapper should have red background class
      const iconWrapper = document.querySelector('.bg-red-100');
      expect(iconWrapper).toBeInTheDocument();

      // The confirm button should have red text class
      const confirmBtn = screen.getByRole('button', { name: 'Confirm' });
      expect(confirmBtn.className).toContain('text-red-600');
    });

    it('applies blue-themed classes when danger=false (default)', () => {
      renderDialog({ danger: false });

      // The icon wrapper should have blue background class
      const iconWrapper = document.querySelector('.bg-blue-100');
      expect(iconWrapper).toBeInTheDocument();

      // The confirm button should have blue text class
      const confirmBtn = screen.getByRole('button', { name: 'Confirm' });
      expect(confirmBtn.className).toContain('text-blue-600');
    });
  });

  describe('Event listener cleanup', () => {
    it('removes keydown listener when component unmounts', () => {
      const onCancel = vi.fn();
      const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener');

      const { unmount } = renderDialog({ onCancel });
      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        'keydown',
        expect.any(Function),
      );
    });

    it('removes keydown listener when open changes to false', () => {
      const onCancel = vi.fn();
      const removeEventListenerSpy = vi.spyOn(document, 'removeEventListener');

      const { rerender } = render(
        <ConfirmDialog {...defaultProps} onCancel={onCancel} open={true} />,
      );

      // Escape should work while open
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).toHaveBeenCalledOnce();

      // Change open to false -- the useEffect cleanup should fire
      rerender(
        <ConfirmDialog {...defaultProps} onCancel={onCancel} open={false} />,
      );

      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        'keydown',
        expect.any(Function),
      );

      // After closing, Escape should NOT trigger onCancel again
      onCancel.mockClear();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onCancel).not.toHaveBeenCalled();
    });
  });
});
