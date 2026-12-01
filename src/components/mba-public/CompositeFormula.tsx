import type { CompositeComponent, CompositePolicy, CompositeRule } from "@/data/mbaSnapshotTypes";
import { TableWrap, Td, Th } from "@/components/mba-public/MbaPublicUi";
import { INPUT_LABEL, bandPoints, bandRange, resolveRule, weightLabel } from "@/lib/iimCallPredictor";

/**
 * One IIM's shortlisting formula as its policy states it: each part with its
 * weight, each component with its maximum and its scoring rule (point tables in
 * full). Components a student cannot compute say why.
 */

const GENDER_ORDER = ["male", "female", "transgender"];

function RuleText({ policy, comp }: { policy: CompositePolicy; comp: CompositeComponent }) {
  const rule: CompositeRule = resolveRule(policy, comp);
  const unit = INPUT_LABEL[comp.input] ?? "value";
  switch (rule.type) {
    case "linear":
      return (
        <span>
          {rule.factor} × {unit}
          {rule.cap != null ? ` (max ${rule.cap})` : ""}
        </span>
      );
    case "bands":
      return (
        <ul className="space-y-0.5">
          {rule.bands.map((b, i) => (
            <li key={i} className="tabular-nums">
              <span className="text-slate-500">{bandRange(b)}:</span> {bandPoints(b, unit)}
            </li>
          ))}
        </ul>
      );
    case "categorical": {
      const keys = Object.keys(rule.map).sort((a, b) => {
        const ia = GENDER_ORDER.indexOf(a);
        const ib = GENDER_ORDER.indexOf(b);
        return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib) || a.localeCompare(b);
      });
      return (
        <ul className="space-y-0.5">
          {keys.map((k) => (
            <li key={k}>
              <span className="capitalize text-slate-500">{k}:</span> {rule.map[k]}
            </li>
          ))}
        </ul>
      );
    }
    case "byGroup":
      return <span>Different table per {INPUT_LABEL[rule.groupInput] ?? rule.groupInput}</span>;
    case "unknown":
      return <span className="text-slate-600">{rule.reason}</span>;
    default:
      return null;
  }
}

export default function CompositeFormula({ policy, caption }: { policy: CompositePolicy; caption?: string }) {
  if (policy.parts.length === 0) return null;
  return (
    <TableWrap caption={caption ?? `${policy.shortName} shortlisting formula`}>
      <thead>
        <tr>
          <Th>Part (weight)</Th>
          <Th>Component</Th>
          <Th className="text-right">Max points</Th>
          <Th>How it is scored</Th>
        </tr>
      </thead>
      <tbody>
        {policy.parts.map((part) =>
          part.components.map((comp, i) => (
            <tr key={comp.id}>
              {i === 0 && (
                <td
                  rowSpan={part.components.length}
                  className="w-[22%] border-b border-slate-100 px-4 py-3 align-top font-semibold text-slate-900"
                >
                  <span className="block">{part.label}</span>
                  <span className="mt-0.5 block text-[12.5px] font-medium text-[#2F43F2]">{weightLabel(policy, part)}</span>
                  {part.combine === "oneOf" && (
                    <span className="mt-1 block text-[12px] font-normal text-slate-500">Only one of these counts.</span>
                  )}
                  {part.poolNormalisation && (
                    <span className="mt-1 block text-[12px] font-normal leading-5 text-slate-500">{part.poolNormalisation}</span>
                  )}
                </td>
              )}
              <Td>
                <span className="block">{comp.label}</span>
                {!comp.computable && (
                  <span className="mt-1 inline-block rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                    Not computable by a student
                  </span>
                )}
              </Td>
              <Td className="text-right tabular-nums">{comp.maxPoints ?? "—"}</Td>
              <Td className="text-[13px] leading-6">
                <RuleText policy={policy} comp={comp} />
                {comp.note && <p className="mt-1 text-[12px] leading-5 text-slate-500">{comp.note}</p>}
              </Td>
            </tr>
          )),
        )}
      </tbody>
    </TableWrap>
  );
}
