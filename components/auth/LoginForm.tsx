'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock } from 'lucide-react';
import { signInWithEmail, signInWithGoogle } from '@/services/auth';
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
import { Input } from '@/components/ui/Input';

export function LoginForm() {
  const router = useRouter();
  const { openModal, closeModal } = useAuthModal();
  const { user, initialized, profile, setProfile } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  useEffect(() => {
    if (initialized && user) {
      closeModal();
      if (profile) router.replace('/dashboard');
      else router.replace('/onboarding');
    }
  }, [initialized, user, profile, router, closeModal]);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoadingEmail(true);
    try {
      const cred = await signInWithEmail(email, password);
      const userProfile = await getUser(cred.user.uid);
      setProfile(userProfile);
      router.replace(userProfile ? '/dashboard' : '/onboarding');
    } catch {
      setError('E-mail ou senha incorretos. Tente novamente.');
    } finally {
      setLoadingEmail(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    setLoadingGoogle(true);
    try {
      const cred = await signInWithGoogle();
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
      title="Que bom te ver de novo"
      description="Entre para continuar sua viagem."
      mood={error ? 'error' : loadingEmail || loadingGoogle ? 'loading' : 'idle'}
    >

      <AuthGoogleButton
        label="Entrar com Google"
        loading={loadingGoogle}
        disabled={loadingGoogle || loadingEmail}
        onClick={handleGoogleLogin}
      />

      <AuthFormDivider />

      <form onSubmit={handleEmailLogin} className="au-form">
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
        <Input
          label="Senha"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <AuthFormError message={error} />

        <AuthSubmitButton
          label="Entrar"
          loadingLabel="Entrando…"
          loading={loadingEmail}
          disabled={loadingEmail || loadingGoogle}
        />
      </form>

      <AuthFormFooter>
        Não tem uma conta?{' '}
        <button
          type="button"
          onClick={() => openModal('signup')}
        >
          Criar conta grátis
        </button>
      </AuthFormFooter>
    </AuthSheet>
  );
}
