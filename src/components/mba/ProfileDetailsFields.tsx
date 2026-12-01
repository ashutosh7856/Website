import { useId } from 'react';
import { MBA_CATEGORIES, type MbaCategory, type MbaGender } from '@/api/mba';
import { GRADUATION_DISCIPLINES } from '@/lib/mbaCandidateProfile';
import { cleanDecimal, type DetailsDraft, type DetailsErrors } from '@/lib/mbaProfileDetails';

const labelCls = 'block font-[Poppins] text-[12.5px] font-semibold text-[var(--ink)]';
const inputCls =
  'mt-1 block w-full min-w-0 rounded-xl border border-[var(--borders-default)] bg-white px-3 py-2 font-[Poppins] text-[14px] text-[var(--ink)] outline-none focus:border-[var(--brand-purple-400)] aria-[invalid=true]:border-[var(--red-500)]';

function NumberField({
  label,
  value,
  error,
  onChange,
  placeholder,
  integer = false,
}: {
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  placeholder?: string;
  integer?: boolean;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <input
        id={id}
        inputMode={integer ? 'numeric' : 'decimal'}
        value={value}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => onChange(integer ? e.target.value.replace(/\D/g, '').slice(0, 3) : cleanDecimal(e.target.value))}
        className={inputCls}
      />
      {error && (
        <p id={`${id}-err`} className="mt-1 font-[Poppins] text-[11.5px] text-[var(--red-500)]">
          {error}
        </p>
      )}
    </div>
  );
}

/** The CAT scorecard's four percentiles (used on its own by the dashboard's result card). */
export function CatResultFields({
  draft,
  errors,
  onChange,
}: {
  draft: DetailsDraft;
  errors: DetailsErrors;
  onChange: (next: DetailsDraft) => void;
}) {
  const set = (key: 'overall' | 'varc' | 'dilr' | 'qa') => (v: string) => onChange({ ...draft, [key]: v });
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <NumberField label="Overall percentile" value={draft.overall} error={errors.overall} onChange={set('overall')} placeholder="e.g. 97.82" />
      <NumberField label="VARC" value={draft.varc} error={errors.varc} onChange={set('varc')} placeholder="optional" />
      <NumberField label="DILR" value={draft.dilr} error={errors.dilr} onChange={set('dilr')} placeholder="optional" />
      <NumberField label="QA" value={draft.qa} error={errors.qa} onChange={set('qa')} placeholder="optional" />
    </div>
  );
}

/** Profile 2.0: CAT result, academics, work experience, category, gender, PwD. All optional. */
export default function ProfileDetailsFields({
  draft,
  errors,
  onChange,
}: {
  draft: DetailsDraft;
  errors: DetailsErrors;
  onChange: (next: DetailsDraft) => void;
}) {
  const set = <K extends keyof DetailsDraft>(key: K) => (v: DetailsDraft[K]) => onChange({ ...draft, [key]: v });
  const legend = 'font-[Poppins] text-[13px] font-bold text-[var(--ink)]';
  return (
    <div className="space-y-5">
      <fieldset className="space-y-2">
        <legend className={legend}>CAT result (from your scorecard)</legend>
        <CatResultFields draft={draft} errors={errors} onChange={onChange} />
      </fieldset>

      <fieldset className="space-y-2">
        <legend className={legend}>Academics</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NumberField label="Class 10 %" value={draft.class10} error={errors.class10} onChange={set('class10')} />
          <NumberField label="Class 12 %" value={draft.class12} error={errors.class12} onChange={set('class12')} />
          <NumberField label="Graduation %" value={draft.graduation} error={errors.graduation} onChange={set('graduation')} />
          <div className="min-w-0">
            <label className={labelCls}>
              Degree
              <select
                value={draft.discipline}
                onChange={(e) => set('discipline')(e.target.value as DetailsDraft['discipline'])}
                className={inputCls}
              >
                <option value="">Not given</option>
                {GRADUATION_DISCIPLINES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <p className="font-[Poppins] text-[11px] text-[var(--neutral-500)]">
          Use percentages as on your marksheets (convert a CGPA the way your board or university says). Final-year
          students: graduation % so far.
        </p>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className={legend}>Work and category</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NumberField
            label="Work experience (months)"
            value={draft.workMonths}
            error={errors.workMonths}
            onChange={set('workMonths')}
            placeholder="0 if fresher"
            integer
          />
          <div className="min-w-0">
            <label className={labelCls}>
              Category
              <select value={draft.category} onChange={(e) => set('category')(e.target.value as MbaCategory | '')} className={inputCls}>
                <option value="">Not given</option>
                {MBA_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="min-w-0">
            <label className={labelCls}>
              Gender
              <select value={draft.gender} onChange={(e) => set('gender')(e.target.value as MbaGender | '')} className={inputCls}>
                <option value="">Not given</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Transgender">Transgender</option>
              </select>
            </label>
          </div>
          <div className="min-w-0">
            <label className={labelCls}>
              PwD
              <select value={draft.pwd} onChange={(e) => set('pwd')(e.target.value as DetailsDraft['pwd'])} className={inputCls}>
                <option value="">Not given</option>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </label>
          </div>
        </div>
        <p className="font-[Poppins] text-[11px] leading-relaxed text-[var(--neutral-500)]">
          Category, gender and PwD are optional. They are used only to compare your percentiles with each IIM&rsquo;s
          minimums for your category. The AI never sees them.
        </p>
        <label className="flex cursor-pointer items-start gap-2 font-[Poppins] text-[12px] text-[var(--neutral-700)]">
          <input
            type="checkbox"
            checked={draft.shareCategory}
            onChange={(e) => set('shareCategory')(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--brand-purple-500)]"
          />
          <span>
            Let my counsellor see my category, gender and PwD status
            <span className="block text-[11px] text-[var(--neutral-500)]">
              Only when you also share your profile on a counsellor request. Off by default.
            </span>
          </span>
        </label>
      </fieldset>
    </div>
  );
}
