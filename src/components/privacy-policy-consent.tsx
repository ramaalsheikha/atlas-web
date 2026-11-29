import { useId, useState } from "react";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  CONSENT_KEYS,
  PRIVACY_POLICY,
  firstMissingConsent,
  type ConsentKey,
  type ConsentState,
  type PolicyBlock,
} from "@/lib/privacy-policy";

interface Props {
  value: ConsentState;
  onChange: (key: ConsentKey, checked: boolean) => void;
  showErrors?: boolean;
}

function Block({ block }: { block: PolicyBlock }) {
  if (block.kind === "sub") {
    return <h4 className="text-[12px] font-semibold text-foreground mt-3 mb-1">{block.text}</h4>;
  }
  if (block.kind === "ul") {
    return (
      <ul className="list-disc ps-5 space-y-1 my-1.5">
        {block.items.map(item => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  return <p className="my-1.5">{block.text}</p>;
}

export function PrivacyPolicyConsent({ value, onChange, showErrors = false }: Props) {
  const { lang } = useI18n();
  const doc = PRIVACY_POLICY[lang];
  const [expanded, setExpanded] = useState(false);
  const baseId = useId();
  const panelId = `${baseId}-policy`;
  const missing = firstMissingConsent(value);

  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        {doc.consentHeading}
      </legend>

      <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
        <div className="flex items-start gap-3 p-4">
          <ShieldCheck className="w-5 h-5 flex-shrink-0 text-[#8A6D28] dark:text-[#C9A24B]" />
          <div className="min-w-0">
            <p className="text-sm font-semibold">{doc.title}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{doc.meta.join(" · ")}</p>
            <p className="text-xs text-muted-foreground leading-relaxed mt-2">{doc.intro}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(prev => !prev)}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="w-full flex items-center justify-between gap-2 px-4 py-2.5 border-t border-border text-xs font-semibold hover:bg-muted/60 transition-colors"
        >
          {expanded ? doc.closeLabel : doc.openLabel}
          <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>

        {expanded && (
          <div
            id={panelId}
            role="region"
            aria-label={doc.title}
            tabIndex={0}
            className="max-h-80 overflow-y-auto px-4 py-4 border-t border-border bg-card text-xs leading-relaxed text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{doc.subtitle}</p>
            {doc.sections.map(section => (
              <section key={section.id} className="mt-4">
                <h3 className="text-[13px] font-semibold text-foreground mb-1">{section.heading}</h3>
                {section.blocks.map((block, index) => (
                  <Block key={index} block={block} />
                ))}
              </section>
            ))}
            <section className="mt-4">
              <h3 className="text-[13px] font-semibold text-foreground mb-1">{doc.contactHeading}</h3>
              <p className="my-1.5">{doc.contactCountry}</p>
              <a href={`mailto:${doc.contactEmail}`} className="underline underline-offset-2 hover:text-foreground">
                {doc.contactEmail}
              </a>
            </section>
            <p className="mt-4 pt-3 border-t border-border">{doc.acknowledgement}</p>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">{doc.consentIntro}</p>

      <div className="space-y-2.5">
        {CONSENT_KEYS.map(key => {
          const invalid = showErrors && !value[key];
          return (
            <label
              key={key}
              htmlFor={`${baseId}-${key}`}
              className={`flex items-start gap-2.5 cursor-pointer select-none rounded-lg border px-3 py-2.5 transition-colors ${
                invalid
                  ? "border-red-300 bg-red-50 dark:border-red-300/40 dark:bg-red-900/20"
                  : "border-transparent hover:bg-muted/40"
              }`}
            >
              <input
                id={`${baseId}-${key}`}
                type="checkbox"
                checked={value[key]}
                aria-invalid={invalid}
                aria-describedby={invalid && missing === key ? `${baseId}-consent-error` : undefined}
                onChange={e => onChange(key, e.target.checked)}
                className="mt-0.5 w-4 h-4 flex-shrink-0 rounded accent-current"
              />
              <span className="text-sm text-muted-foreground leading-relaxed">{doc.consentLabels[key]}</span>
            </label>
          );
        })}
      </div>

      {showErrors && missing && (
        <p id={`${baseId}-consent-error`} className="text-xs text-red-600 dark:text-red-300">
          {doc.consentErrors[missing]}
        </p>
      )}
    </fieldset>
  );
}
