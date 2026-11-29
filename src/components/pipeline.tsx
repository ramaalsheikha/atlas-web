import * as React from "react";
import { Link } from "wouter";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useInView } from "@/hooks/use-in-view";

export type StageStatus = "done" | "active" | "pending" | "blocked";

const STATUS_RING: Record<StageStatus, string> = {
  done: "border-emerald-600/50 bg-emerald-50 dark:bg-emerald-900/30",
  active: "border-gold bg-accent",
  pending: "border-card-border bg-card",
  blocked: "border-red-500/40 bg-red-50 dark:bg-red-900/25",
};

const STATUS_ICON: Record<StageStatus, string> = {
  done: "text-emerald-600 dark:text-emerald-300",
  active: "text-amber-600 dark:text-amber-300",
  pending: "text-muted-foreground",
  blocked: "text-red-500 dark:text-red-300",
};

const STATUS_DOT: Record<StageStatus, string> = {
  done: "bg-emerald-600 dark:bg-emerald-300",
  active: "bg-gold",
  pending: "bg-muted-foreground/35",
  blocked: "bg-red-500",
};

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "transition-all duration-700 ease-out motion-reduce:transition-none",
        inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function RevealGroup({
  children,
  step = 90,
  className = "",
}: {
  children: React.ReactNode;
  step?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {React.Children.toArray(children).map((child, i) => (
        <Reveal key={i} delay={i * step}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}

export function Rail({
  vertical = false,
  progress = 1,
  flowing = false,
  className = "",
}: {
  vertical?: boolean;
  progress?: number;
  flowing?: boolean;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>(0.2);
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div ref={ref} aria-hidden="true" className={cn("pointer-events-none", className)}>
      <svg
        className="w-full h-full rtl:-scale-x-100"
        viewBox={vertical ? "0 0 4 100" : "0 0 100 4"}
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d={vertical ? "M2,0 L2,100" : "M0,2 L100,2"}
          stroke="currentColor"
          strokeWidth="2"
          className="text-card-border"
        />
        <path
          d={vertical ? "M2,0 L2,100" : "M0,2 L100,2"}
          stroke="#C9A24B"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength="1"
          className={cn("rail-line", inView && "rail-line-in")}
          style={{ strokeDashoffset: inView ? 1 - clamped : 1 }}
        />
        {flowing && (
          <path
            d={vertical ? "M2,0 L2,100" : "M0,2 L100,2"}
            stroke="#C9A24B"
            strokeWidth="2"
            strokeLinecap="round"
            pathLength="1"
            className="rail-flow opacity-70"
          />
        )}
      </svg>
    </div>
  );
}

export function PageHeader({
  kicker,
  title,
  sub,
  actions,
  className = "",
}: {
  kicker?: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("relative", className)}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="min-w-0">
          {kicker && (
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gold" />
              {kicker}
            </p>
          )}
          <h1 className="font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight leading-tight">{title}</h1>
          {sub && <div className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{sub}</div>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
      </div>
      <div className="header-rail mt-5 h-px w-full" />
    </header>
  );
}

export function SectionHeading({
  kicker,
  title,
  sub,
  action,
  className = "",
}: {
  kicker?: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-end justify-between gap-4 mb-4", className)}>
      <div className="min-w-0">
        {kicker && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1.5">
            {kicker}
          </p>
        )}
        <h2 className="font-display text-lg font-bold tracking-tight">{title}</h2>
        {sub && <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function PanelCard({
  children,
  className = "",
  interactive = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "card-node rounded-2xl border border-card-border bg-card text-card-foreground shadow-sm",
        interactive &&
          "transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-gold/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatTile({
  label,
  value,
  unit,
  sub,
  icon: Icon,
  tone = "gold",
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  sub?: React.ReactNode;
  icon?: React.ElementType;
  tone?: "gold" | "ink" | "emerald" | "muted";
}) {
  const toneClass = {
    gold: "text-amber-600 dark:text-amber-300",
    ink: "text-foreground",
    emerald: "text-emerald-600 dark:text-emerald-300",
    muted: "text-muted-foreground",
  }[tone];

  return (
    <PanelCard interactive className="p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
        {Icon && (
          <span className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
            <Icon className="w-4 h-4 text-foreground" strokeWidth={2} />
          </span>
        )}
      </div>
      <p className={cn("mt-3 font-display text-2xl font-bold tabular-nums leading-none", toneClass)}>
        {value}
        {unit && <span className="ms-1 text-sm font-medium text-muted-foreground">{unit}</span>}
      </p>
      {sub && <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{sub}</p>}
    </PanelCard>
  );
}

export type PipelineStep = {
  icon?: React.ElementType;
  title: string;
  text?: string;
  status?: StageStatus;
  href?: string;
  meta?: string;
};

export function PipelineSteps({
  steps,
  className = "",
}: {
  steps: PipelineStep[];
  className?: string;
}) {
  const doneCount = steps.filter(s => s.status === "done").length;
  const activeIndex = steps.findIndex(s => s.status === "active");
  const filled = activeIndex >= 0 ? activeIndex : doneCount;
  const progress = steps.length > 1 ? filled / (steps.length - 1) : 1;

  return (
    <div className={cn("relative", className)}>
      <Rail
        className="hidden md:block absolute top-10 start-[10%] w-[80%] h-4 text-card-border"
        progress={progress}
        flowing={activeIndex >= 0}
      />
      <Rail
        vertical
        className="md:hidden absolute top-8 start-[19px] w-1 h-[calc(100%-3rem)]"
        progress={progress}
        flowing={activeIndex >= 0}
      />

      <ol className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-6 md:gap-8" style={{ gridAutoFlow: "row" }}>
        {steps.map((step, i) => {
          const status = step.status ?? "pending";
          const Icon = step.icon;
          const node = (
            <div className="flex md:flex-col items-start md:items-center gap-4 md:gap-0 md:text-center">
              <div
                className={cn(
                  "relative z-10 w-10 h-10 md:w-20 md:h-20 rounded-xl md:rounded-2xl border shadow-sm flex items-center justify-center flex-shrink-0 node-pop",
                  STATUS_RING[status],
                  status === "active" && "node-pulse",
                )}
                style={{ animationDelay: `${i * 110}ms` }}
              >
                {status === "done" ? (
                  <Check className={cn("w-5 h-5 md:w-8 md:h-8", STATUS_ICON.done)} strokeWidth={2.4} />
                ) : Icon ? (
                  <Icon className={cn("w-5 h-5 md:w-8 md:h-8", STATUS_ICON[status])} strokeWidth={2} />
                ) : (
                  <span className={cn("font-display text-sm md:text-xl font-bold", STATUS_ICON[status])}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                )}
                <span
                  className={cn(
                    "absolute -top-1 -end-1 w-3 h-3 rounded-full border-2 border-card",
                    STATUS_DOT[status],
                  )}
                />
              </div>
              <div className="min-w-0 md:mt-5">
                <h3 className="font-display text-base font-bold tracking-tight">{step.title}</h3>
                {step.meta && (
                  <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {step.meta}
                  </p>
                )}
                {step.text && (
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed md:max-w-xs md:mx-auto">
                    {step.text}
                  </p>
                )}
              </div>
            </div>
          );

          return (
            <li key={step.title}>
              <Reveal delay={i * 120}>
                {step.href ? (
                  <Link href={step.href} className="block group">
                    {node}
                    <span className="mt-3 hidden md:inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                      <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ) : (
                  node
                )}
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function StageTrack({
  stages,
  current,
  className = "",
}: {
  stages: string[];
  current: number;
  className?: string;
}) {
  const progress = stages.length > 1 ? Math.max(0, Math.min(current, stages.length - 1)) / (stages.length - 1) : 1;

  return (
    <div className={cn("relative", className)} role="list">
      <Rail
        className="absolute top-[11px] start-[6%] w-[88%] h-1"
        progress={progress}
        flowing={current < stages.length - 1}
      />
      <div className="relative flex items-start justify-between gap-2">
        {stages.map((stage, i) => {
          const status: StageStatus = i < current ? "done" : i === current ? "active" : "pending";
          return (
            <div key={stage} role="listitem" className="flex flex-col items-center gap-2 flex-1 min-w-0">
              <span
                className={cn(
                  "relative z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-card node-pop",
                  status === "done" && "border-emerald-600 dark:border-emerald-300",
                  status === "active" && "border-gold node-pulse",
                  status === "pending" && "border-card-border",
                )}
                style={{ animationDelay: `${i * 90}ms` }}
              >
                {status === "done" ? (
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-300" strokeWidth={3} />
                ) : (
                  <span className={cn("w-2 h-2 rounded-full", STATUS_DOT[status])} />
                )}
              </span>
              <span
                className={cn(
                  "text-[11px] font-medium text-center leading-tight",
                  status === "pending" ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProgressRail({
  value,
  label,
  className = "",
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  const { ref, inView } = useInView<HTMLDivElement>(0.2);

  return (
    <div ref={ref} className={cn("space-y-1.5", className)}>
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-semibold tabular-nums text-foreground">{pct.toFixed(0)}%</span>
        </div>
      )}
      <div className="relative h-1.5 w-full rounded-full bg-secondary overflow-hidden">
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-[1.4s] ease-out motion-reduce:transition-none"
          style={{ width: inView ? `${pct}%` : "0%" }}
        />
        {pct > 0 && pct < 100 && (
          <div className="absolute inset-0 stage-shimmer rounded-full" />
        )}
      </div>
    </div>
  );
}
