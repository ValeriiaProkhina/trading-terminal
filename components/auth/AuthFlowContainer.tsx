import { useState } from 'react';
import type { Language } from '../../App';
import { LoginFormPanel } from '../forms/LoginFormPanel';
import { ForgotStep } from './ForgotStep';
import { ResetStep } from './ResetStep';

export type AuthStep = 'login' | 'forgot' | 'reset';

export type AuthFlowContainerProps = {
  onSuccess: (token: string, user: unknown) => void;
  onClose: () => void;
  onSwitchToRegister: () => void;
  language?: Language;
  variant?: 'page' | 'panel';
  onStepChange?: (step: AuthStep) => void;
};

export function AuthFlowContainer({
  onSuccess,
  onClose,
  onSwitchToRegister,
  language = 'en',
  variant = 'page',
  onStepChange,
}: AuthFlowContainerProps) {
  const [step, setStep] = useState<AuthStep>('login');
  const [emailForReset, setEmailForReset] = useState('');

  const appearance = variant === 'panel' ? 'fintech' : 'mui';
  const layout = variant === 'panel' ? 'sidebar' : 'page';

  const handleSetStep = (newStep: AuthStep) => {
    setStep(newStep);
    onStepChange?.(newStep);
  };

  if (step === 'forgot') {
    return (
      <ForgotStep
        language={language}
        appearance={appearance}
        onSuccess={(email) => {
          setEmailForReset(email);
          handleSetStep('reset');
        }}
        onBack={() => handleSetStep('login')}
      />
    );
  }

  if (step === 'reset') {
    return (
      <ResetStep
        language={language}
        appearance={appearance}
        email={emailForReset}
        onSuccess={() => handleSetStep('login')}
        onBack={() => handleSetStep('login')}
      />
    );
  }

  return (
    <LoginFormPanel
      onSuccess={onSuccess}
      onClose={onClose}
      onSwitchToRegister={onSwitchToRegister}
      language={language}
      layout={layout}
      appearance={appearance}
      onForgotPasswordClick={() => handleSetStep('forgot')}
    />
  );
}
