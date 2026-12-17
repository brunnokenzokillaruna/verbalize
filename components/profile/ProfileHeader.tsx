import { User } from 'lucide-react';
import { PassportPageHeader } from '@/components/ui/PassportDesk';
import type { SupportedLanguage } from '@/types';

type ProfileHeaderProps = {
  language: SupportedLanguage;
};

export function ProfileHeader({ language }: ProfileHeaderProps) {
  return (
    <PassportPageHeader
      Icon={User}
      language={language}
      title="Perfil"
      subtitle="Seu passaporte, o que personaliza suas lições e sua conta."
    />
  );
}
