import { useEffect, useState } from "react";
import { useSearch } from "wouter";
import {
  useListCompanies, getListCompaniesQueryKey,
  useInvestorInsights, getInvestorInsightsQueryKey,
  type InvestorInsights,
} from "@/api";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Brain, Send, User, Target, AlertTriangle, TrendingUp,
  RefreshCw, Building2, Star, ChevronDown,
} from "lucide-react";

type Message = { role: "user" | "ai"; text: string };

const QUICK_PROMPTS = [
  { label: "Summarize this company", icon: Building2 },
  { label: "Highlight growth signals", icon: TrendingUp },
  { label: "Identify key risks", icon: AlertTriangle },
  { label: "Questions for due diligence", icon: Target },
  { label: "Estimate investment readiness", icon: Star },
];

function buildResponse(prompt: string, insights: InvestorInsights): string {
  const lower = prompt.toLowerCase();
  const bullets = (items: string[]) => items.map(x => `• ${x}`).join("\n");

  if (lower.includes("growth") || lower.includes("signal") || lower.includes("opportunit")) {
    return insights.growthSignals.length
      ? `Growth signals — ${insights.companyName}\n\n${bullets(insights.growthSignals)}`
      : `No specific growth signals were detected for ${insights.companyName} from the current data.`;
  }
  if (lower.includes("risk") || lower.includes("concern") || lower.includes("flag")) {
    return insights.riskFlags.length
      ? `Key risk flags — ${insights.companyName}\n\n${bullets(insights.riskFlags)}`
      : `No material risk flags were detected for ${insights.companyName} from the current data.`;
  }
  if (lower.includes("due diligence") || lower.includes("question")) {
    return insights.dueDiligenceQuestions.length
      ? `Due diligence questions — ${insights.companyName}\n\n${insights.dueDiligenceQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`
      : `No due diligence questions were generated for ${insights.companyName}.`;
  }
  if (lower.includes("readiness") || lower.includes("ready") || lower.includes("invest")) {
    return `Investment readiness — ${insights.companyName}\n\n${insights.readinessAssessment}`;
  }
  const sections = [
    `${insights.companyName} — Summary\n\n${insights.summary}`,
    insights.growthSignals.length ? `Growth signals\n${bullets(insights.growthSignals.slice(0, 3))}` : "",
    insights.riskFlags.length ? `Risk flags\n${bullets(insights.riskFlags.slice(0, 3))}` : "",
    `Readiness\n${insights.readinessAssessment}`,
  ].filter(Boolean);
  return sections.join("\n\n");
}

function AiMessage({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  if (isUser) {
    return (
      <div className="flex items-start gap-3 justify-end">
        <div className="max-w-lg bg-primary/10 border border-primary/20 rounded-xl rounded-tr-sm px-4 py-2.5">
          <p className="text-sm">{msg.text}</p>
        </div>
        <div className="w-7 h-7 rounded-full bg-muted border border-border flex items-center justify-center flex-shrink-0">
          <User className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
        <Brain className="w-3.5 h-3.5 text-primary" />
      </div>
      <div className="max-w-2xl bg-muted/40 border border-border/50 rounded-xl rounded-tl-sm px-4 py-3 space-y-1.5">
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{msg.text}</p>
      </div>
    </div>
  );
}

export default function InvestorCopilot() {
  const { t } = useI18n();
  const search = useSearch();
  const urlCompany = new URLSearchParams(search).get("company");

  const { data: companies, isLoading: companiesLoading } = useListCompanies({
    query: { queryKey: getListCompaniesQueryKey() }
  });
  const [companyId, setCompanyId] = useState<number | undefined>(urlCompany ? Number(urlCompany) : undefined);
  const activeCompanyId = companyId ?? companies?.[0]?.id;

  const { data: insights, isLoading: insightsLoading, isError } = useInvestorInsights(activeCompanyId, {
    query: { queryKey: getInvestorInsightsQueryKey(activeCompanyId) }
  });

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);

  useEffect(() => {
    if (insights) {
      setMessages([{
        role: "ai",
        text: `Atlas Investment Copilot — analyzing ${insights.companyName}.\n\n${insights.summary}\n\nAsk me about growth signals, risk flags, due diligence questions, or investment readiness — or use the quick prompts above.`,
      }]);
    }
  }, [insights?.companyId]);

  const sendMessage = (text: string) => {
    if (!text.trim() || !insights) return;
    setMessages(prev => [...prev, { role: "user", text }]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      setMessages(prev => [...prev, { role: "ai", text: buildResponse(text, insights) }]);
      setThinking(false);
    }, 600);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-h-[800px]">
      <div className="mb-4 flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Brain className="w-6 h-6 text-primary" />{t("org_investor_copilot_title")}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t("org_investor_copilot_subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              className="h-9 ps-3 pe-8 rounded-lg border border-border bg-muted/30 text-sm appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
              value={activeCompanyId ?? ""}
              onChange={e => setCompanyId(Number(e.target.value))}
              aria-label="Select company"
            >
              {companiesLoading && <option value="">Loading companies…</option>}
              {(companies ?? []).map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute end-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 h-9"
            onClick={() => insights && setMessages(m => m.slice(0, 1))}>
            <RefreshCw className="w-3 h-3" />Reset
          </Button>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-none flex-shrink-0">
        {QUICK_PROMPTS.map(p => (
          <button key={p.label} onClick={() => sendMessage(p.label)} disabled={!insights}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/60 text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-primary/5 whitespace-nowrap transition-colors disabled:opacity-50">
            <p.icon className="w-3 h-3" />{p.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0">
        {insightsLoading || companiesLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 max-w-2xl" />
            <Skeleton className="h-16 max-w-xl" />
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center py-16 text-muted-foreground gap-2">
            <AlertTriangle className="w-8 h-8 opacity-30" />
            <p className="text-sm">Could not load insights for this company.</p>
          </div>
        ) : !activeCompanyId ? (
          <div className="flex flex-col items-center py-16 text-muted-foreground gap-2">
            <Building2 className="w-8 h-8 opacity-30" />
            <p className="text-sm">No companies available yet.</p>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => <AiMessage key={i} msg={msg} />)}
            {thinking && (
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
                  <Brain className="w-3.5 h-3.5 text-primary animate-pulse" />
                </div>
                <div className="px-4 py-2.5 bg-muted/40 border border-border/50 rounded-xl rounded-tl-sm">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex gap-2 mt-4 flex-shrink-0">
        <input
          className="flex-1 h-10 px-4 rounded-xl border border-border bg-muted/30 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          placeholder="Ask about growth, risks, due diligence, or readiness..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && !thinking && sendMessage(input)}
          disabled={!insights}
        />
        <Button size="sm" className="h-10 px-4 gap-1.5" onClick={() => sendMessage(input)} disabled={thinking || !input.trim() || !insights}>
          <Send className="w-3.5 h-3.5" />Send
        </Button>
      </div>
    </div>
  );
}
