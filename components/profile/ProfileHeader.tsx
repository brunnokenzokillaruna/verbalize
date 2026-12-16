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
      subtitle="Seus dados, suas preferências de estudo e os erros que vale revisar."
    />
  );
}
