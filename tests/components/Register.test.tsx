import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Register } from '../../components/Register';
import { translations } from '../../translations';

vi.mock('../../config', () => ({ getServerUrl: () => '' }));

const en = translations['en'].auth;
const ru = translations['ru'].auth;

/**
 * Helper: find an input element by the text content of its sibling label.
 * The Register component renders <div><label>Text *</label><input /></div>
 * without htmlFor/id association, so getByLabelText does not work.
 * Uses includes() to handle labels with appended " *".
 */
function getInputByLabel(container: HTMLElement, labelText: string): HTMLInputElement {
  const labels = container.querySelectorAll('label');
  for (const label of labels) {
    const text = label.textContent?.trim() ?? '';
    if (text === labelText || text === `${labelText} *`) {
      const input = label.parentElement?.querySelector('input');
      if (input) return input as HTMLInputElement;
    }
  }
  throw new Error(`No input found for label "${labelText}"`);
}

describe('Register', () => {
  const defaultProps = {
    onClose: vi.fn(),
    onSuccess: vi.fn(),
    onSwitchToLogin: vi.fn(),
  };

  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    defaultProps.onClose = vi.fn();
    defaultProps.onSuccess = vi.fn();
    defaultProps.onSwitchToLogin = vi.fn();
    // Ensure window.location.search is clean for non-URL-param tests
    window.history.pushState({}, '', '/');
  });

  /**
   * Helper: set URL query string before render.
   * Uses history.pushState so that window.location.search reflects
   * the new value without triggering navigation.
   */
  function setUrlSearch(search: string) {
    window.history.pushState({}, '', `/${search}`);
  }

  /** Helper: create a mock verify-code success response */
  function mockVerifyCodeSuccess(inviter = { username: 'admin', role: 'admin' }) {
    return {
      ok: true,
      json: () => Promise.resolve({ valid: true, inviter }),
    };
  }

  /** Helper: create a mock verify-code failure response */
  function mockVerifyCodeFailure(error?: string) {
    return {
      ok: false,
      json: () => Promise.resolve({ valid: false, error }),
    };
  }

  /**
   * Helper: fill all required fields and validate the invitation code.
   * After calling this, the form is ready to submit.
   */
  async function fillFormAndValidateCode(
    container: HTMLElement,
    user: ReturnType<typeof userEvent.setup>,
    opts: {
      code?: string;
      username?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {}
  ) {
    const {
      code = 'AB12',
      username = 'newuser',
      email = 'new@test.com',
      password = 'password123',
      confirmPassword = 'password123',
    } = opts;

    // Type invitation code and blur to trigger verification
    const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
    await user.clear(codeInput);
    await user.type(codeInput, code);

    // Mock verify-code response before blur
    fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());
    await user.tab(); // blur triggers verification

    // Wait for verification to complete
    await waitFor(() => {
      expect(screen.getByText(en.codeValid, { exact: false })).toBeInTheDocument();
    });

    await user.type(getInputByLabel(container, en.username), username);
    await user.type(getInputByLabel(container, en.email), email);
    await user.type(getInputByLabel(container, en.password), password);
    await user.type(getInputByLabel(container, en.confirmPassword), confirmPassword);
  }

  // ─── Rendering ────────────────────────────────────────────────────

  describe('rendering', () => {
    it('should render registration form with all fields', () => {
      const { container } = render(<Register {...defaultProps} />);

      expect(screen.getByRole('heading', { name: en.registerTitle })).toBeInTheDocument();
      expect(screen.getByPlaceholderText(en.inviteCodePlaceholder)).toBeInTheDocument();
      expect(getInputByLabel(container, en.username)).toBeInTheDocument();
      expect(getInputByLabel(container, en.email)).toBeInTheDocument();
      expect(getInputByLabel(container, en.password)).toBeInTheDocument();
      expect(getInputByLabel(container, en.confirmPassword)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: en.registerButton })).toBeInTheDocument();
    });

    it('should mark all inputs as required', () => {
      const { container } = render(<Register {...defaultProps} />);

      expect(screen.getByPlaceholderText(en.inviteCodePlaceholder)).toBeRequired();
      expect(getInputByLabel(container, en.username)).toBeRequired();
      expect(getInputByLabel(container, en.email)).toBeRequired();
      expect(getInputByLabel(container, en.password)).toBeRequired();
      expect(getInputByLabel(container, en.confirmPassword)).toBeRequired();
    });

    it('should render password inputs with type="password"', () => {
      const { container } = render(<Register {...defaultProps} />);

      expect(getInputByLabel(container, en.password)).toHaveAttribute('type', 'password');
      expect(getInputByLabel(container, en.confirmPassword)).toHaveAttribute('type', 'password');
    });

    it('should render email input with type="email"', () => {
      const { container } = render(<Register {...defaultProps} />);

      expect(getInputByLabel(container, en.email)).toHaveAttribute('type', 'email');
    });

    it('should set invitation code input maxLength to 4', () => {
      render(<Register {...defaultProps} />);

      expect(screen.getByPlaceholderText(en.inviteCodePlaceholder)).toHaveAttribute(
        'maxLength',
        '4'
      );
    });

    it('should set password input minLength=6 and maxLength=72', () => {
      const { container } = render(<Register {...defaultProps} />);

      const passwordInput = getInputByLabel(container, en.password);
      expect(passwordInput).toHaveAttribute('minLength', '6');
      expect(passwordInput).toHaveAttribute('maxLength', '72');
    });

    it('should show "Max 72 characters" hint', () => {
      render(<Register {...defaultProps} />);

      expect(screen.getByText(en.maxChars)).toBeInTheDocument();
    });

    it('should render the "switch to login" link', () => {
      render(<Register {...defaultProps} />);

      expect(screen.getByText(en.hasAccount)).toBeInTheDocument();
    });
  });

  // ─── Internationalization ─────────────────────────────────────────

  describe('internationalization', () => {
    it('should render in Russian when language="ru"', () => {
      const { container } = render(<Register {...defaultProps} language="ru" />);

      expect(screen.getByRole('heading', { name: ru.registerTitle })).toBeInTheDocument();
      expect(screen.getByPlaceholderText(ru.inviteCodePlaceholder)).toBeInTheDocument();
      expect(getInputByLabel(container, ru.username)).toBeInTheDocument();
      expect(getInputByLabel(container, ru.email)).toBeInTheDocument();
      expect(getInputByLabel(container, ru.password)).toBeInTheDocument();
      expect(getInputByLabel(container, ru.confirmPassword)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: ru.registerButton })).toBeInTheDocument();
      expect(screen.getByText(ru.hasAccount)).toBeInTheDocument();
      expect(screen.getByText(ru.maxChars)).toBeInTheDocument();
    });
  });

  // ─── Callbacks ────────────────────────────────────────────────────

  describe('callbacks', () => {
    it('should call onClose when the close button (X) is clicked', async () => {
      const user = userEvent.setup();
      render(<Register {...defaultProps} />);

      const heading = screen.getByRole('heading', { name: en.registerTitle });
      const headerDiv = heading.closest('div')!;
      const closeButton = headerDiv.querySelector('button')!;
      await user.click(closeButton);

      expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('should call onSwitchToLogin when "has account" link is clicked', async () => {
      const user = userEvent.setup();
      render(<Register {...defaultProps} />);

      await user.click(screen.getByText(en.hasAccount));

      expect(defaultProps.onSwitchToLogin).toHaveBeenCalledTimes(1);
    });
  });

  // ─── Invitation Code Verification ────────────────────────────────

  describe('invitation code verification', () => {
    it('should call POST /api/auth/verify-code on blur with a 4-char code', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB12');
      await user.tab(); // trigger blur

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toBe('/api/auth/verify-code');
        expect(options.method).toBe('POST');
        expect(JSON.parse(options.body)).toEqual({ invitation_code: 'AB12' });
      });
    });

    it('should show "Code is valid" message when code verification succeeds', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce(
        mockVerifyCodeSuccess({ username: 'admin', role: 'admin' })
      );

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB12');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(en.codeValid, { exact: false })).toBeInTheDocument();
        expect(screen.getByText(/admin/)).toBeInTheDocument();
      });
    });

    it('should show "Code invalid" message when code verification fails', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce(mockVerifyCodeFailure());

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'XXXX');
      await user.tab();

      // codeInvalid and invalidInviteCode are the same string, so both the
      // inline validation hint and the error div appear. Use getAllByText.
      await waitFor(() => {
        const elements = screen.getAllByText(en.codeInvalid);
        expect(elements.length).toBeGreaterThanOrEqual(1);
      });
    });

    it('should show "Checking code..." during verification', async () => {
      const user = userEvent.setup();
      let resolveResponse!: (value: unknown) => void;
      fetchMock.mockReturnValueOnce(
        new Promise((resolve) => {
          resolveResponse = resolve;
        })
      );

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB12');
      await user.tab();

      expect(screen.getByText(en.checkingCode)).toBeInTheDocument();

      // Resolve to clean up
      resolveResponse(mockVerifyCodeSuccess());
      await waitFor(() => {
        expect(screen.queryByText(en.checkingCode)).not.toBeInTheDocument();
      });
    });

    it('should not call verify-code when code is shorter than 4 characters', async () => {
      const user = userEvent.setup();

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB');
      await user.tab();

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('should not call verify-code when code input is empty on blur', async () => {
      const user = userEvent.setup();

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.click(codeInput);
      await user.tab();

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('should reset codeValid state when code input value changes', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB12');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(en.codeValid, { exact: false })).toBeInTheDocument();
      });

      // Change the code -- triggers onChange which resets codeValid to null
      await user.clear(codeInput);
      await user.type(codeInput, 'XX');

      // "Code is valid" message should disappear
      expect(screen.queryByText(en.codeValid, { exact: false })).not.toBeInTheDocument();
    });
  });

  // ─── URL Parameter Pre-fill ───────────────────────────────────────

  describe('URL parameter pre-fill', () => {
    it('should pre-fill invitation code from URL query param "ref"', async () => {
      setUrlSearch('?ref=XY99');
      fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      expect(codeInput).toHaveValue('XY99');
    });

    it('should auto-verify the code from URL param on mount', async () => {
      setUrlSearch('?ref=XY99');
      fetchMock.mockResolvedValueOnce(
        mockVerifyCodeSuccess({ username: 'referrer', role: 'user' })
      );

      render(<Register {...defaultProps} />);

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toBe('/api/auth/verify-code');
        expect(JSON.parse(options.body)).toEqual({ invitation_code: 'XY99' });
      });

      await waitFor(() => {
        expect(screen.getByText(en.codeValid, { exact: false })).toBeInTheDocument();
      });
    });

    it('should truncate ref param to 4 characters', () => {
      setUrlSearch('?ref=ABCDE');
      fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      expect(codeInput).toHaveValue('ABCD');
    });
  });

  // ─── Password Validation ─────────────────────────────────────────

  describe('password validation', () => {
    it('should show error when passwords do not match on submit', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      // First validate code
      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB12');
      fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());
      await user.tab();
      await waitFor(() => {
        expect(screen.getByText(en.codeValid, { exact: false })).toBeInTheDocument();
      });

      // Fill form with mismatched passwords
      await user.type(getInputByLabel(container, en.username), 'user1');
      await user.type(getInputByLabel(container, en.email), 'a@b.com');
      await user.type(getInputByLabel(container, en.password), 'password1');
      await user.type(getInputByLabel(container, en.confirmPassword), 'different');

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(screen.getByText(en.passwordsDontMatch)).toBeInTheDocument();
      });

      // fetch should NOT have been called for register (only for verify-code)
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('should show error when password exceeds 72 characters on submit', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      // Validate code
      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB12');
      fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());
      await user.tab();
      await waitFor(() => {
        expect(screen.getByText(en.codeValid, { exact: false })).toBeInTheDocument();
      });

      const longPassword = 'a'.repeat(73);

      await user.type(getInputByLabel(container, en.username), 'user1');
      await user.type(getInputByLabel(container, en.email), 'a@b.com');

      // The HTML maxLength=72 prevents userEvent.type from entering 73 chars,
      // so we use fireEvent.change to bypass the HTML constraint for this test.
      const passwordInput = getInputByLabel(container, en.password);
      fireEvent.change(passwordInput, { target: { value: longPassword } });
      const confirmInput = getInputByLabel(container, en.confirmPassword);
      fireEvent.change(confirmInput, { target: { value: longPassword } });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(screen.getByText(en.passwordTooLong)).toBeInTheDocument();
      });
    });
  });

  // ─── Submit Button State ─────────────────────────────────────────

  describe('submit button state', () => {
    it('should disable submit button when code is not validated', () => {
      render(<Register {...defaultProps} />);

      expect(screen.getByRole('button', { name: en.registerButton })).toBeDisabled();
    });

    it('should enable submit button once code is validated', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB12');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByRole('button', { name: en.registerButton })).not.toBeDisabled();
      });
    });

    it('should disable submit button when code is invalid', async () => {
      const user = userEvent.setup();
      fetchMock.mockResolvedValueOnce(mockVerifyCodeFailure());

      render(<Register {...defaultProps} />);

      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'XXXX');
      await user.tab();

      await waitFor(() => {
        const elements = screen.getAllByText(en.codeInvalid);
        expect(elements.length).toBeGreaterThanOrEqual(1);
      });

      expect(screen.getByRole('button', { name: en.registerButton })).toBeDisabled();
    });

    it('should show loading text during submission', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user);

      let resolveRegister!: (value: unknown) => void;
      fetchMock.mockReturnValueOnce(
        new Promise((resolve) => {
          resolveRegister = resolve;
        })
      );

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      expect(screen.getByRole('button', { name: en.registering })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: en.registering })).toBeDisabled();

      // Resolve to clean up
      resolveRegister({
        ok: true,
        json: () => Promise.resolve({ success: true, access_token: 't', user: {} }),
      });
    });
  });

  // ─── Form Submission ─────────────────────────────────────────────

  describe('form submission', () => {
    it('should call fetch with correct URL and body on submit', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user, {
        code: 'AB12',
        username: 'newuser',
        email: 'new@test.com',
        password: 'mypassword',
        confirmPassword: 'mypassword',
      });

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            access_token: 'reg-token',
            user: { id: 2, username: 'newuser' },
          }),
      });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        const registerCall = fetchMock.mock.calls.find(
          (call: [string, RequestInit]) => call[0] === '/api/auth/register'
        );
        expect(registerCall).toBeDefined();
        const [url, options] = registerCall!;
        expect(url).toBe('/api/auth/register');
        expect(options.method).toBe('POST');
        expect(options.headers).toEqual({ 'Content-Type': 'application/json' });
        const body = JSON.parse(options.body as string);
        expect(body.username).toBe('newuser');
        expect(body.email).toBe('new@test.com');
        expect(body.password).toBe('mypassword');
        expect(body.invitation_code).toBe('AB12');
      });
    });

    it('should sanitize username, email, and invitation code in request body', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      // Type code and verify
      const codeInput = screen.getByPlaceholderText(en.inviteCodePlaceholder);
      await user.type(codeInput, 'AB12');
      fetchMock.mockResolvedValueOnce(mockVerifyCodeSuccess());
      await user.tab();
      await waitFor(() => {
        expect(screen.getByText(en.codeValid, { exact: false })).toBeInTheDocument();
      });

      await user.type(getInputByLabel(container, en.username), '<b>user</b>');
      await user.type(getInputByLabel(container, en.email), 'test@e.com');
      await user.type(getInputByLabel(container, en.password), 'pass123');
      await user.type(getInputByLabel(container, en.confirmPassword), 'pass123');

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({ success: true, access_token: 't', user: { id: 1 } }),
      });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        const registerCall = fetchMock.mock.calls.find(
          (call: [string, RequestInit]) => call[0] === '/api/auth/register'
        );
        expect(registerCall).toBeDefined();
        const body = JSON.parse(registerCall![1].body as string);
        expect(body.username).toBe('user');
        expect(body.username).not.toContain('<b>');
      });
    });

    it('should store token and user in localStorage on success', async () => {
      const user = userEvent.setup();
      const mockUser = { id: 2, username: 'newuser' };
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({ success: true, access_token: 'reg-token', user: mockUser }),
      });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledWith('auth_token', 'reg-token');
        expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser));
      });
    });

    it('should call onSuccess and onClose on successful registration', async () => {
      const user = userEvent.setup();
      const mockUser = { id: 2, username: 'newuser' };
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user);

      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({ success: true, access_token: 'reg-token', user: mockUser }),
      });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(defaultProps.onSuccess).toHaveBeenCalledWith('reg-token', mockUser);
        expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
      });
    });

    it('should show error message from response on failed registration', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user);

      fetchMock.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ error: 'Username already taken' }),
      });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(screen.getByText('Username already taken')).toBeInTheDocument();
      });
      expect(defaultProps.onSuccess).not.toHaveBeenCalled();
    });

    it('should show generic register error when response has no error field', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user);

      fetchMock.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({}),
      });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(screen.getByText(en.registerError)).toBeInTheDocument();
      });
    });

    it('should show connection error on network failure', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user);

      fetchMock.mockRejectedValueOnce(new Error('Network failure'));

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(screen.getByText('Network failure')).toBeInTheDocument();
      });
    });

    it('should disable submit button when code is not valid on initial render', () => {
      render(<Register {...defaultProps} />);

      expect(screen.getByRole('button', { name: en.registerButton })).toBeDisabled();
    });

    it('should not call onSuccess or onClose on failed submission', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user);

      fetchMock.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ error: 'fail' }),
      });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(screen.getByText('fail')).toBeInTheDocument();
      }, { timeout: 10000 });
      expect(defaultProps.onSuccess).not.toHaveBeenCalled();
      expect(defaultProps.onClose).not.toHaveBeenCalled();
    }, 15000);

    it('should re-enable submit button after submission completes with error', async () => {
      const user = userEvent.setup();
      const { container } = render(<Register {...defaultProps} />);

      await fillFormAndValidateCode(container, user);

      fetchMock.mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ error: 'Some error' }),
      });

      await user.click(screen.getByRole('button', { name: en.registerButton }));

      await waitFor(() => {
        expect(screen.getByText('Some error')).toBeInTheDocument();
      });

      // Button should be re-enabled (not loading, code is still valid)
      expect(screen.getByRole('button', { name: en.registerButton })).not.toBeDisabled();
    });
  });
});
