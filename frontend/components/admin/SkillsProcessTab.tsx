'use client';

import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type { CmsProcessStep, CmsSkill } from '@/backend/lib/portfolio-types';
import { TechIcon } from '@/frontend/components/TechIcon';

interface SkillsProcessTabProps {
  skills: CmsSkill[];
  processSteps: CmsProcessStep[];
  onSaveSkill: (skill: Partial<CmsSkill> & { name: string }) => Promise<void>;
  onDeleteSkill: (id: string) => Promise<void>;
  onReorderSkills: (orderedIds: string[]) => Promise<void>;
  onSaveProcess: (steps: CmsProcessStep[]) => Promise<void>;
}

export function SkillsProcessTab({
  skills,
  processSteps,
  onSaveSkill,
  onDeleteSkill,
  onReorderSkills,
  onSaveProcess,
}: SkillsProcessTabProps) {
  const [name, setName] = useState('');
  const [iconKey, setIconKey] = useState('');
  const [category, setCategory] = useState<'primary' | 'familiar'>('primary');
  const [evidence, setEvidence] = useState('');
  const [stepsDraft, setStepsDraft] = useState<CmsProcessStep[]>(processSteps);
  const [savingProcess, setSavingProcess] = useState(false);

  useEffect(() => {
    setStepsDraft(processSteps);
  }, [processSteps]);

  async function handleAddSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await onSaveSkill({
      name: name.trim(),
      iconKey: (iconKey.trim() || name.trim().toLowerCase().replace(/[^a-z0-9]/g, '')),
      category,
      evidence: evidence.trim() || undefined,
      color: '#E8552E',
    });
    setName('');
    setIconKey('');
    setEvidence('');
  }

  async function moveSkill(group: 'primary' | 'familiar', idxInGroup: number, delta: -1 | 1) {
    const groupSkills = skills.filter((s) => s.category === group);
    const otherSkills = skills.filter((s) => s.category !== group);
    const targetIdx = idxInGroup + delta;
    if (targetIdx < 0 || targetIdx >= groupSkills.length) return;
    const copy = [...groupSkills];
    const [moved] = copy.splice(idxInGroup, 1);
    copy.splice(targetIdx, 0, moved);
    const merged =
      group === 'primary' ? [...copy, ...otherSkills] : [...otherSkills, ...copy];
    await onReorderSkills(merged.map((s) => s.id));
  }

  async function handleProcessSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingProcess(true);
    try {
      await onSaveProcess(stepsDraft);
    } finally {
      setSavingProcess(false);
    }
  }

  const primarySkills = skills.filter((s) => s.category === 'primary');
  const familiarSkills = skills.filter((s) => s.category === 'familiar');

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E8552E] mb-1">
          Skills &amp; Process
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA]">
          Tech Stack &amp; <span className="italic text-[#E8552E]">Workflow</span>
        </h1>
      </div>

      {/* Add Skill Form */}
      <form onSubmit={handleAddSkill} className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#F4F1EA]">Add Technology</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            placeholder="Name (e.g. Docker)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="glass-input min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
          />
          <input
            placeholder="Icon key (auto if blank)"
            value={iconKey}
            onChange={(e) => setIconKey(e.target.value)}
            className="glass-input min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
          />
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value === 'familiar' ? 'familiar' : 'primary')
            }
            className="glass-input min-h-[44px] px-3 rounded-xl text-sm text-[#F4F1EA] bg-[#131210]"
          >
            <option value="primary">Primary Stack</option>
            <option value="familiar">Familiar With</option>
          </select>
          <input
            placeholder="Evidence (project / usage)"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            className="glass-input min-h-[44px] px-3.5 rounded-xl text-sm text-[#F4F1EA]"
          />
        </div>
        <button
          type="submit"
          className="min-h-[44px] px-5 rounded-full bg-[#E8552E] text-[#070707] font-medium text-sm inline-flex items-center gap-2 hover:bg-[#FF7849]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Skill</span>
        </button>
      </form>

      {/* Primary & Familiar Skill Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {([
          { label: 'Primary Stack', key: 'primary' as const, items: primarySkills },
          { label: 'Familiar With', key: 'familiar' as const, items: familiarSkills },
        ]).map((group) => (
          <div key={group.key} className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#E8552E]">
              {group.label} ({group.items.length})
            </h2>
            <div className="space-y-2.5">
              {group.items.map((skill, idx) => (
                <div
                  key={skill.id}
                  className="glass-card rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <TechIcon iconKey={skill.iconKey} color="#E8552E" className="w-5 h-5 flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#F4F1EA] truncate">{skill.name}</div>
                      {skill.evidence && (
                        <div className="text-[11px] text-[#8E8880] truncate">{skill.evidence}</div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => moveSkill(group.key, idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${skill.name} up`}
                      className="min-w-[34px] min-h-[34px] rounded-lg border border-white/[0.1] inline-flex items-center justify-center text-[#C8C2B8] disabled:opacity-30 hover:border-[#E8552E]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSkill(group.key, idx, 1)}
                      disabled={idx === group.items.length - 1}
                      aria-label={`Move ${skill.name} down`}
                      className="min-w-[34px] min-h-[34px] rounded-lg border border-white/[0.1] inline-flex items-center justify-center text-[#C8C2B8] disabled:opacity-30 hover:border-[#E8552E]"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveSkill({
                          ...skill,
                          category: skill.category === 'primary' ? 'familiar' : 'primary',
                        })
                      }
                      title={`Move to ${skill.category === 'primary' ? 'Familiar' : 'Primary'}`}
                      aria-label={`Move ${skill.name} group`}
                      className="min-w-[34px] min-h-[34px] rounded-lg border border-white/[0.1] inline-flex items-center justify-center text-[#E8552E] hover:border-[#E8552E]"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSkill(skill.id)}
                      aria-label={`Remove ${skill.name}`}
                      className="min-w-[34px] min-h-[34px] rounded-lg border border-red-400/25 text-red-200 inline-flex items-center justify-center hover:bg-red-950/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Process Steps Editor */}
      <form onSubmit={handleProcessSubmit} className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-2xl text-[#F4F1EA]">Process Steps</h2>
          <button
            type="submit"
            disabled={savingProcess}
            className="min-h-[44px] px-5 rounded-full bg-[#E8552E] text-[#070707] font-medium text-sm inline-flex items-center gap-2 hover:bg-[#FF7849] disabled:opacity-60"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{savingProcess ? 'Saving...' : 'Save Process'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stepsDraft.map((step, idx) => (
            <div key={step.id} className="glass-card rounded-2xl p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={step.code}
                  onChange={(e) => {
                    const copy = [...stepsDraft];
                    copy[idx] = { ...step, code: e.target.value };
                    setStepsDraft(copy);
                  }}
                  placeholder="01"
                  className="glass-input min-h-[40px] px-3 rounded-xl text-xs font-mono text-[#E8552E]"
                />
                <input
                  value={step.title}
                  onChange={(e) => {
                    const copy = [...stepsDraft];
                    copy[idx] = { ...step, title: e.target.value };
                    setStepsDraft(copy);
                  }}
                  placeholder="Title"
                  className="col-span-2 glass-input min-h-[40px] px-3 rounded-xl text-sm text-[#F4F1EA]"
                />
              </div>
              <textarea
                rows={3}
                value={step.detail}
                onChange={(e) => {
                  const copy = [...stepsDraft];
                  copy[idx] = { ...step, detail: e.target.value };
                  setStepsDraft(copy);
                }}
                className="glass-input w-full px-3 py-2 rounded-xl text-xs text-[#D6D0C6]"
              />
              <input
                value={step.deliverable}
                onChange={(e) => {
                  const copy = [...stepsDraft];
                  copy[idx] = { ...step, deliverable: e.target.value };
                  setStepsDraft(copy);
                }}
                placeholder="Deliverable pill"
                className="glass-input w-full min-h-[40px] px-3 rounded-xl text-xs font-mono text-[#FF7849]"
              />
            </div>
          ))}
        </div>
      </form>
    </div>
  );
}
