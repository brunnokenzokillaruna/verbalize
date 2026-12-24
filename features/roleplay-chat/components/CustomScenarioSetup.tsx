'use client';

import { useEffect, useState, useTransition } from 'react';
import { ArrowLeft } from 'lucide-react';
import { suggestRoleplayRoles } from '@/app/actions/suggestRoleplayRoles';
import { buildCustomScenario } from '@/features/roleplay-chat/buildCustomScenario';
import { userRolesForAiRole } from '@/features/roleplay-chat/roleSuggestions';
import type { RoleplayRolePair, RoleplayScenario } from '@/features/roleplay-chat/types';
import type { ProficiencyLevel } from '@/types';

const FIELD =
  'w-full rounded-xl border-2 border-border-strong bg-surface px-3.5 text-[16px] text-text-primary focus-visible:border-highlight focus-visible:outline-none disabled:opacity-50';
const LABEL = 'text-[14px] font-bold text-text-primary';

export function CustomScenarioSetup({
  level,
  onReady,
  onCancel,
}: {
  level: ProficiencyLevel;
  onReady: (scenario: RoleplayScenario) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState('');
  const [pairs, setPairs] = useState<RoleplayRolePair[]>([]);
  const [aiRole, setAiRole] = useState('');
  const [userRole, setUserRole] = useState('');
  const [objective, setObjective] = useState('');
  const [pending, startTransition] = useTransition();
  const [hint, setHint] = useState<string | null>(null);

  const userOptions = aiRole ? userRolesForAiRole(pairs, aiRole) : [];

  useEffect(() => {
    setUserRole('');
  }, [aiRole]);

  function requestRoles() {
    const trimmed = text.trim();
    if (trimmed.length < 8) {
      setHint('Descreva o cenário com pelo menos uma frase curta.');
      return;
    }
    setHint(null);
    startTransition(async () => {
      const result = await suggestRoleplayRoles(trimmed);
      setPairs(result.pairs);
      setAiRole(result.pairs[0]?.aiRolePt ?? '');
      setUserRole('');
      if (result.usedFallback) {
        setHint('Estas são sugestões prontas. Escolha e ajuste como quiser.');
      }
    });
  }

  function confirm() {
    if (!aiRole || !userRole || objective.trim().length < 4) return;
    onReady(
      buildCustomScenario({
        scenarioText: text,
        aiRolePt: aiRole,
        userRolePt: userRole,
        objectivePt: objective.trim(),
        level,
      }),
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <button
          type="button"
          onClick={onCancel}
          className="text-text-secondary hover:text-text-primary focus-visible:ring-primary -ml-2 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[15px] font-semibold focus-visible:ring-2 focus-visible:outline-none"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Voltar às cenas prontas
        </button>
        <h2 className="rp-title">Criar a minha cena</h2>
      </div>

      <label className="flex flex-col gap-1">
        <span className={LABEL}>Descreva a situação</span>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setPairs([]);
            setAiRole('');
            setUserRole('');
          }}
          rows={pairs.length > 0 ? 2 : 3}
          maxLength={280}
          placeholder="Quero pedir comida num restaurante barato em Lyon"
          className={`${FIELD} resize-none py-2.5 leading-snug`}
        />
      </label>

      {hint && <p className="text-text-secondary text-[14px]">{hint}</p>}

      {pairs.length === 0 ? (
        <button
          type="button"
          disabled={pending || text.trim().length < 8}
          onClick={requestRoles}
          className="pp-cta rp-cta"
        >
          {pending ? 'Pensando nos papéis…' : 'Sugerir os papéis'}
        </button>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex min-w-0 flex-col gap-1">
              <span className={LABEL}>O personagem é</span>
              <select value={aiRole} onChange={(e) => setAiRole(e.target.value)} className={`${FIELD} h-12 cursor-pointer`}>
                {pairs.map((p) => (
                  <option key={p.aiRolePt} value={p.aiRolePt}>
                    {p.aiRolePt}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-1">
              <span className={LABEL}>Você é</span>
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                disabled={!aiRole}
                className={`${FIELD} h-12 cursor-pointer`}
              >
                <option value="">Escolha</option>
                {userOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className={LABEL}>O que você quer conseguir</span>
            <input
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              maxLength={160}
              placeholder="Pedir o prato do dia e a conta"
              className={`${FIELD} h-12`}
            />
          </label>
          <button
            type="button"
            disabled={!aiRole || !userRole || objective.trim().length < 4}
            onClick={confirm}
            className="pp-cta rp-cta"
          >
            Usar esta cena
          </button>
        </>
      )}
    </div>
  );
}
