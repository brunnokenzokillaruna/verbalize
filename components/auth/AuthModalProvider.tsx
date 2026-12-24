'use client';

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { AUTH_CSS } from './authCss';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';

type ModalType = 'login' | 'signup' | null;

interface AuthModalContextProps {
  modalType: ModalType;
  openModal: (type: ModalType) => void;
  closeModal: () => void;
}

const AuthModalContext = createContext<AuthModalContextProps | undefined>(undefined);

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [modalType, setModalType] = useState<ModalType>(null);
  const pressedOutside = useRef(false);
  const opener = useRef<HTMLElement | null>(null);

  const openModal = (type: ModalType) => {
    if (!modalType) opener.current = document.activeElement as HTMLElement | null;
    setModalType(type);
  };
  const closeModal = () => {
    setModalType(null);
    opener.current?.focus();
  };

  useEffect(() => {
    if (!modalType) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [modalType]);

  return (
    <AuthModalContext.Provider value={{ modalType, openModal, closeModal }}>
      {children}

      {modalType && (
        <div
          className="au-backdrop animate-fade-in"
          onPointerDown={(e) => {
            pressedOutside.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            // Not when a text selection that began in a field ends out here
            if (pressedOutside.current && e.target === e.currentTarget) closeModal();
          }}
          role="presentation"
        >
          <style dangerouslySetInnerHTML={{ __html: AUTH_CSS }} />
          {modalType === 'login' ? <LoginForm /> : <SignupForm />}
        </div>
      )}
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const context = useContext(AuthModalContext);
  if (!context) {
    throw new Error('useAuthModal must be used within an AuthModalProvider');
  }
  return context;
}
