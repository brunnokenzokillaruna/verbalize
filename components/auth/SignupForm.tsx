'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Check } from 'lucide-react';
import { signUpWithEmail, signInWithGoogle } from '@/services/auth';
import { getUser } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';
import { useAuthModal } from '@/components/auth/AuthModalProvider';
import {
  AuthFormDivider,
  AuthFormError,
  AuthFormFooter,
  AuthGoogleButton,
  AuthSheet,
  AuthSubmitButton,
} from '@/components/auth/AuthFormLayout';
import { OPEN_COURSES_TITLE } from '@/lib/pausedCourses';
import { Input } from '@/components/ui/Input';

/** The three things a good password has, ticked while the person types. */
function PasswordChecks({ password }: { password: string }) {
  const checks = [
    { label: '8 caracteres', ok: password.length >= 8 },
    { label: 'Uma maiúscula', ok: /[A-Z]/.test(password) },
    { label: 'Um número', ok: /\d/.test(password) },
  ];

  return (
    <ul className="au-checks" aria-label="Uma senha forte tem">
      {checks.map((c) => (
        <li key={c.label} data-ok={c.ok}>
          <span className="au-tick" aria-hidden="true">
            <Check size={11} strokeWidth={4} />
          </span>
          {c.label}
          {c.ok && <span className="sr-only">, pronto</span>}
        </li>
      ))}
    </ul>
  );
}

export function SignupForm() {
  const router = useRouter();
  const { openModal, closeModal } = useAuthModal();
  const { user, profile, initialized, setProfile } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  useEffect(() => {
    if (initialized && user) {
      closeModal();
      if (profile) router.replace('/dashboard');
      else router.replace(`/onboarding${name ? `?name=${encodeURIComponent(name)}` : ''}`);
    }
  }, [initialized, user, profile, router, name, closeModal]);

  async function handleEmailSignup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('A senha deve ter pelo menos 8 caracteres.');
      return;
    }
    setLoadingEmail(true);
    try {
      await signUpWithEmail(email, password);
      router.replace(`/onboarding?name=${encodeURIComponent(name)}`);
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;

      switch (code) {
        case 'auth/email-already-in-use':
          setError('Este e-mail já está cadastrado. Tente fazer login.');
          break;
        case 'auth/invalid-email':
          setError('E-mail inválido. Verifique o formato digitado.');
          break;
        case 'auth/weak-password':
          setError('Senha muito fraca. Tente uma senha mais complexa.');
          break;
        case 'auth/operation-not-allowed':
          setError('O cadastro com e-mail não está ativado. Contate o suporte.');
          break;
        case 'auth/network-request-failed':
          setError('Falha na rede. Verifique sua conexão.');
          break;
        default:
          setError('Erro ao criar conta. Tente novamente em instantes.');
      }
    } finally {
      setLoadingEmail(false);
    }
  }

  async function handleGoogleSignup() {
    setError('');
    setLoadingGoogle(true);
    try {
      const cred = await signInWithGoogle();
      // "Cadastrar com Google" with an account that already exists is a login.
      const userProfile = await getUser(cred.user.uid);
      setProfile(userProfile);
      router.replace(userProfile ? '/dashboard' : '/onboarding');
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/popup-closed-by-user') return;
      if (code === 'auth/popup-blocked') {
        setError('Popup bloqueado pelo navegador. Permita popups e tente novamente.');
        return;
      }
      setError('Erro ao entrar com Google. Tente novamente.');
    } finally {
      setLoadingGoogle(false);
    }
  }

  if (initialized && user) return null;

  return (
    <AuthSheet
      title="Crie sua conta grátis"
      description={`${OPEN_COURSES_TITLE} a partir do seu português.`}
      mood={error ? 'error' : loadingEmail || loadingGoogle ? 'loading' : 'idle'}
    >

      <AuthGoogleButton
        label="Cadastrar com Google"
        loading={loadingGoogle}
        disabled={loadingGoogle || loadingEmail}
        onClick={handleGoogleSignup}
      />

      <AuthFormDivider />

      <form onSubmit={handleEmailSignup} className="au-form">
        <Input
          label="Nome"
          type="text"
          autoComplete="name"
          placeholder="Seu nome"
          icon={User}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="flex flex-col gap-2">
          <Input
            label="Senha"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <PasswordChecks password={password} />
        </div>

        <AuthFormError message={error} />

        <AuthSubmitButton
          label="Criar conta grátis"
          loadingLabel="Criando conta…"
          loading={loadingEmail}
          disabled={loadingEmail || loadingGoogle}
        />
      </form>

      <AuthFormFooter>
        Já tem uma conta?{' '}
        <button
          type="button"
          onClick={() => openModal('login')}
        >
          Entrar
        </button>
      </AuthFormFooter>
    </AuthSheet>
  );
}
