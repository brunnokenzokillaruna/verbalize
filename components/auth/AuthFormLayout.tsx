import { useRef, type ReactNode } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useAuthModal } from '@/components/auth/AuthModalProvider';
import { Tuca, type TucaExpression, type TucaMotion } from '@/components/mascot/Tuca';
import { useFocusTrap } from '@/hooks/useFocusTrap';

type AuthMood = 'idle' | 'loading' | 'error';

const MOODS: Record<AuthMood, { expression: TucaExpression; motion: TucaMotion }> = {
  idle: { expression: 'feliz', motion: 'parado' },
  loading: { expression: 'animado', motion: 'parado' },
  error: { expression: 'quase', motion: 'errar' },
};

type AuthSheetProps = {
  title: string;
  description: string;
  /** Tuca reacts to what the form is doing. */
  mood: AuthMood;
  children: ReactNode;
};

/** A sheet of cream paper with Tuca looking over it: from the bottom on phones, centered on wide screens. */
export function AuthSheet({ title, description, mood, children }: AuthSheetProps) {
  const { closeModal } = useAuthModal();
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true);

  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="auth-title" className="au-dialog">
      <div className="au-tuca">
        <Tuca variant="cabeca" {...MOODS[mood]} />
      </div>
      <div className="au-sheet">
        <h2 id="auth-title" className="au-title">
          {title}
        </h2>
        <p className="au-lead">{description}</p>
        {children}
      </div>
      {/* Last in the DOM, so that the focus starts on the form */}
      <button type="button" onClick={closeModal} className="au-close" aria-label="Fechar">
        <X size={22} aria-hidden="true" />
      </button>
    </div>
  );
}

export function AuthFormFooter({ children }: { children: ReactNode }) {
  return <p className="au-foot">{children}</p>;
}

export function AuthFormDivider() {
  return <p className="au-divider">ou com e-mail</p>;
}

export function AuthFormError({ message }: { message: string }) {
  return (
    <div role="alert">
      {message && (
        <p className="au-error animate-fade-in">
          <AlertCircle size={18} aria-hidden="true" />
          {message}
        </p>
      )}
    </div>
  );
}

export function AuthSubmitButton({
  label,
  loadingLabel,
  loading,
  disabled,
}: {
  label: string;
  loadingLabel: string;
  loading: boolean;
  disabled: boolean;
}) {
  return (
    <button type="submit" disabled={disabled} className="au-submit">
      {loading && <span className="au-spin" aria-hidden="true" />}
      {loading ? loadingLabel : label}
    </button>
  );
}

export function AuthGoogleButton({
  label,
  loading,
  disabled,
  onClick,
}: {
  label: string;
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="au-google">
      {loading ? <span className="au-spin" aria-hidden="true" /> : <GoogleIcon />}
      {label}
    </button>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}
