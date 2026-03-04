import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Login } from '../../components/Login';
import { translations } from '../../translations';

vi.mock('../../config', () => ({ getServerUrl: () => '' }));

const en = translations['en'].auth;
const ru = translations['ru'].auth;

/**
 * Helper: find an input element by the text of its sibling label.
 * The Login component renders <div><label>Text</label><input /></div>
 * without htmlFor/id association, so getByLabelText does not work.
 */
function getInputByLabel(container: HTMLElement, labelText: string): HTMLInputElement {
  const labels = container.querySelectorAll('label');
  for (const label of labels) {
    if (label.textContent?.trim() === labelText) {
      const input = label.parentElement?.querySelector('input');
      if (input) return input as HTMLInputElement;
    }
  }
  throw new Error(`No input found for label "${labelText}"`);
}

describe('Login', () => {
  const defaultProps = {
    onClose: vi.fn(),
    onSuccess: vi.fn(),
    onSwitchToRegister: vi.fn(),
  };

  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    defaultProps.onClose = vi.fn();
    defaultProps.onSuccess = vi.fn();
    defaultProps.onSwitchToRegister = vi.fn();
  });

  // ─── Rendering ────────────────────────────────────────────────────

  describe('rendering', () => {
    it('should render login form with title, username input, password input, and submit button', () => {
      const { container } = render(<Login {...defaultProps} />);

      expect(screen.getByRole('heading', { name: en.loginTitle })).toBeInTheDocument();
      expect(getInputByLabel(container, en.usernameOrEmail)).toBeInTheDocument();
      expect(getInputByLabel(container, en.password)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: en.loginButton })).toBeInTheDocument();
    });

    it('should render password input with type="password"', () => {
      const { container } = render(<Login {...defaultProps} />);

      const passwordInput = getInputByLabel(container, en.password);
      expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('should render username input with type="text"', () => {
      const { container } = render(<Login {...defaultProps} />);

      const usernameInput = getInputByLabel(container, en.usernameOrEmail);
      expect(usernameInput).toHaveAttribute('type', 'text');
    });

    it('should mark both inputs as required', () => {
      const { container } = render(<Login {...defaultProps} />);

      expect(getInputByLabel(container, en.usernameOrEmail)).toBeRequired();
      expect(getInputByLabel(container, en.password)).toBeRequired();
    });

    it('should render the "switch to register" link', () => {
      render(<Login {...defaultProps} />);

      expect(screen.getByText(en.noAccount)).toBeInTheDocument();
    });
  });

  // ─── Internationalization ─────────────────────────────────────────

  describe('internationalization', () => {
    it('should render in Russian when language="ru"', () => {
      const { container } = render(<Login {...defaultProps} language="ru" />);

      expect(screen.getByRole('heading', { name: ru.loginTitle })).toBeInTheDocument();
      expect(getInputByLabel(container, ru.usernameOrEmail)).toBeInTheDocument();
      expect(getInputByLabel(container, ru.password)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: ru.loginButton })).toBeInTheDocument();
      expect(screen.getByText(ru.noAccount)).toBeInTheDocument();
    });

    it('should default to English when no language prop is provided', () => {
      render(<Login {...defaultProps} />);

      expect(screen.getByRole('heading', { name: en.loginTitle })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: en.loginButton })).toBeInTheDocument();
    });
  });

  // ─── Callbacks ────────────────────────────────────────────────────

  describe('callbacks', () => {
    it('should call onClose when the close button (X) is clicked', async () => {
      const user = userEvent.setup();
      render(<Login {...defaultProps} />);

      // The close button is the button inside the header div that contains the SVG icon
      const heading = screen.getByRole('heading', { name: en.loginTitle });
      const headerDiv = heading.closest('div')!;
      const closeButton = headerDiv.querySelector('button')!;
      await user.click(closeButton);

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('should call onSwitchToRegister when "no account" link is clicked', async () => {
      const user = userEvent.setup();
      render(<Login {...defaultProps} />);

      await user.click(screen.getByText(en.noAccount));

      expect(defaultProps.onSwitchToRegister).toHaveBeenCalledTimes(1);
    });
  });

  // ─── Form Submission ─────────────────────────────────────────────

  describe('form submission', () => {
    const fillAndSubmit = async (
      container: HTMLElement,
      user: ReturnType<typeof userEvent.setup>,
      username = 'testuser',
      password = 'password123'
    ) => {
      await user.type(getInputByLabel(container, en.usernameOrEmail), username);
      await user.type(getInputByLabel(container, en.password), password);
      await user.click(screen.getByRole('button', { name: en.loginButton }));
    };

    it('should call fetch with correct URL, method, headers, and body', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ access_token: 'tok', user: { id: 1 } }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, options] = fetchMock.mock.calls[0];
      expect(url).toBe('/api/auth/login');
      expect(options.method).toBe('POST');
      expect(options.headers).toEqual({ 'Content-Type': 'application/json' });
      const body = JSON.parse(options.body);
      expect(body).toEqual({ username: 'testuser', password: 'password123' });
    });

    it('should sanitize the username (strip HTML tags)', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ access_token: 'tok', user: {} }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await user.type(
        getInputByLabel(container, en.usernameOrEmail),
        '<script>alert(1)</script>admin'
      );
      await user.type(getInputByLabel(container, en.password), 'pass');
      await user.click(screen.getByRole('button', { name: en.loginButton }));

      const body = JSON.parse(fetchMock.mock.calls[0][1].body);
      expect(body.username).toBe('alert(1)admin');
      expect(body.username).not.toContain('<script>');
    });

    it('should store token and user in localStorage on success', async () => {
      const user = userEvent.setup();
      const mockUser = { id: 1, username: 'testuser' };
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ access_token: 'my-token', user: mockUser }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', 'my-token');
        expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser));
      });
    });

    it('should call onSuccess with token and user, then onClose on success', async () => {
      const user = userEvent.setup();
      const mockUser = { id: 1, username: 'testuser' };
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ access_token: 'my-token', user: mockUser }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(defaultProps.onSuccess).toHaveBeenCalledWith('my-token', mockUser);
        expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
      });
    });

    it('should show loading state ("Signing in...") during submission', async () => {
      const user = userEvent.setup();
      let resolveResponse!: (value: unknown) => void;
      const pendingPromise = new Promise((resolve) => {
        resolveResponse = resolve;
      });
      fetchMock.mockReturnValueOnce(pendingPromise);

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      expect(screen.getByRole('button', { name: en.loggingIn })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: en.loggingIn })).toBeDisabled();

      // Resolve to clean up
      resolveResponse({
        ok: true,
        json: () => Promise.resolve({ access_token: 't', user: {} }),
      });
    });

    it('should show error message from response body on HTTP error', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ error: 'Invalid credentials' }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
      });
    });

    it('should show detail field from response when error field is absent', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 422,
        json: () => Promise.resolve({ detail: 'Validation failed' }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(screen.getByText('Validation failed')).toBeInTheDocument();
      });
    });

    it('should show generic login error when response body has no error/detail', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({}),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(screen.getByText(en.loginError)).toBeInTheDocument();
      });
    });

    it('should show server unavailable message on 500+ error with non-JSON response', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('not json')),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(screen.getByText(en.serverUnavailable)).toBeInTheDocument();
      });
    });

    it('should show generic login error on 4xx error with non-JSON response', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: () => Promise.reject(new Error('not json')),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(screen.getByText(en.loginError)).toBeInTheDocument();
      });
    });

    it('should show connection error on network failure (fetch throws)', async () => {
      const user = userEvent.setup();
      fetchMock.mockRejectedValueOnce(new Error('Network error'));

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(screen.getByText(en.connectionError)).toBeInTheDocument();
      });
    });

    it('should show error when response is ok but access_token is missing', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ error: 'No token issued' }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(screen.getByText('No token issued')).toBeInTheDocument();
      });
      expect(defaultProps.onSuccess).not.toHaveBeenCalled();
    });

    it('should re-enable submit button after submission completes', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: 'Bad request' }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        const button = screen.getByRole('button', { name: en.loginButton });
        expect(button).not.toBeDisabled();
      });
    });

    it('should not call onSuccess or onClose on failed submission', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: 'fail' }),
      });

      const { container } = render(<Login {...defaultProps} />);
      await fillAndSubmit(container, user);

      await waitFor(() => {
        expect(screen.getByText('fail')).toBeInTheDocument();
      });
      expect(defaultProps.onSuccess).not.toHaveBeenCalled();
      expect(defaultProps.onClose).not.toHaveBeenCalled();
    });
  });
});
