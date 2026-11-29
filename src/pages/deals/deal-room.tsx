import { useRef, useState } from "react";
import { Link, useRoute } from "wouter";
import { format } from "date-fns";
import {
  useGetDealRoom, getDealRoomQueryKey,
  useUploadAgreement, useSignDeal, useCompleteDeal,
  type DealRoom as DealRoomData, type DealStatus, type DealFundingStatus,
} from "@/api";
import { API_BASE, ApiError } from "@/lib/api";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StageTrack, Reveal } from "@/components/pipeline";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  ArrowLeft, Banknote, Building2, Check, CheckCircle2, Clock, Download,
  FileText, History, Landmark, Lock, PenLine, Upload, ZoomIn, ZoomOut,
} from "lucide-react";

const STATUS_COLORS: Record<DealStatus, string> = {
  awaiting_agreement: "bg-muted text-muted-foreground border-border",
  agreement_uploaded: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  provider_signed: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  signed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  completed: "bg-teal-500/15 text-teal-400 border-teal-500/30",
};

const STATUS_KEYS: Record<DealStatus, TranslationKey> = {
  awaiting_agreement: "deal_status_awaiting_agreement",
  agreement_uploaded: "deal_status_agreement_uploaded",
  provider_signed: "deal_status_provider_signed",
  signed: "deal_status_signed",
  completed: "deal_status_completed",
};

const TYPE_KEYS: Record<string, TranslationKey> = {
  loan: "pg_type_loan",
  grant: "pg_type_grant",
  government: "pg_type_government",
  programme: "pg_type_programme",
};

const SIGN_STAGE_REACHED: Record<DealStatus, number> = {
  awaiting_agreement: 0,
  agreement_uploaded: 1,
  provider_signed: 2,
  signed: 4,
  completed: 4,
};

const FUNDING_STAGE_REACHED: Record<DealFundingStatus, number> = {
  pending_signatures: 0,
  awaiting_transfer: 1,
  funds_transferred: 3,
};

function DealStatusBadge({ status }: { status: DealStatus }) {
  const { t } = useI18n();
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${STATUS_COLORS[status]}`}>
      {t(STATUS_KEYS[status])}
    </span>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-border/50 last:border-0">
      <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
      <span className="text-sm font-medium text-end">{value}</span>
    </div>
  );
}

function SummaryCard({ deal }: { deal: DealRoomData }) {
  const { t } = useI18n();
  const typeKey = TYPE_KEYS[deal.summary.fundingType.toLowerCase()];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Banknote className="w-4 h-4" />
          {t("deal_summary_title")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-1.5 mb-2">
          <span className="text-3xl font-bold tabular-nums">{deal.summary.amount.toLocaleString()}</span>
          <span className="text-sm text-muted-foreground">{deal.summary.currency}</span>
        </div>
        <InfoRow label={t("deal_summary_opportunity")} value={deal.summary.opportunityTitle} />
        <InfoRow
          label={t("deal_summary_type")}
          value={
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border bg-primary/10 text-primary border-primary/20">
              {typeKey ? t(typeKey) : deal.summary.fundingType}
            </span>
          }
        />
        <InfoRow label={t("deal_summary_company")} value={deal.summary.companyName} />
        <InfoRow label={t("deal_summary_provider")} value={deal.provider.name} />
        <InfoRow label={t("deal_summary_status")} value={<DealStatusBadge status={deal.status} />} />
      </CardContent>
    </Card>
  );
}

function ProviderCard({ deal }: { deal: DealRoomData }) {
  const { t } = useI18n();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Landmark className="w-4 h-4" />
          {t("deal_provider_title")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-4 h-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm">{deal.provider.name}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{deal.provider.description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AgreementCard({ deal }: { deal: DealRoomData }) {
  const { t } = useI18n();
  const upload = useUploadAgreement();
  const inputRef = useRef<HTMLInputElement>(null);
  const [zoom, setZoom] = useState(100);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const fullUrl = deal.agreementUrl ? `${API_BASE}${deal.agreementUrl}` : null;

  const acceptFile = (candidate: File | null | undefined) => {
    setFileError("");
    if (!candidate) return;
    if (candidate.type !== "application/pdf" && !candidate.name.toLowerCase().endsWith(".pdf")) {
      setFileError(t("deal_agreement_invalid_type"));
      return;
    }
    setFile(candidate);
  };

  const handleUpload = () => {
    if (!file) return;
    upload.mutate({ applicationId: deal.applicationId, file }, { onSuccess: () => setFile(null) });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="w-4 h-4" />
          {t("deal_agreement_title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-amber-500 bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-2 leading-relaxed">
          {t("deal_agreement_sample_note")}
        </p>

        {fullUrl ? (
          <>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium truncate flex-1 min-w-0">
                {deal.agreementFileName ?? t("deal_agreement_title")}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0"
                  aria-label={t("deal_agreement_zoom_out")}
                  onClick={() => setZoom(z => Math.max(80, z - 10))}
                  disabled={zoom <= 80}
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </Button>
                <span className="text-xs font-mono tabular-nums w-11 text-center text-muted-foreground">{zoom}%</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0"
                  aria-label={t("deal_agreement_zoom_in")}
                  onClick={() => setZoom(z => Math.min(150, z + 10))}
                  disabled={zoom >= 150}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </Button>
              </div>
              <a href={fullUrl} download={deal.agreementFileName ?? undefined} target="_blank" rel="noreferrer">
                <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs">
                  <Download className="w-3.5 h-3.5" />
                  {t("deal_agreement_download")}
                </Button>
              </a>
            </div>
            <div className="overflow-auto max-h-[75vh] rounded-lg border border-border bg-muted/30">
              <div className="mx-auto min-w-[280px]" style={{ width: `${zoom}%` }}>
                <iframe
                  src={fullUrl}
                  title={deal.agreementFileName ?? t("deal_agreement_title")}
                  className="w-full h-[70vh] block"
                />
              </div>
            </div>
          </>
        ) : deal.canUploadAgreement ? (
          <div className="space-y-3">
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); acceptFile(e.dataTransfer.files[0]); }}
              className={`flex flex-col items-center justify-center gap-2 py-12 rounded-lg border-2 border-dashed cursor-pointer transition-colors ${
                dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              }`}
            >
              <Upload className="w-8 h-8 text-muted-foreground opacity-50" />
              <p className="text-sm font-medium">{t("deal_agreement_upload_cta")}</p>
              <p className="text-xs text-muted-foreground">{t("deal_agreement_upload_hint")}</p>
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={e => { acceptFile(e.target.files?.[0]); e.target.value = ""; }}
              />
            </div>
            {file && (
              <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-muted/50 border border-border/50">
                <span className="text-sm truncate flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="truncate">{file.name}</span>
                </span>
                <Button size="sm" onClick={handleUpload} disabled={upload.isPending} className="flex-shrink-0">
                  {upload.isPending ? t("deal_agreement_uploading") : t("deal_agreement_upload_button")}
                </Button>
              </div>
            )}
            {(fileError || upload.error) && (
              <p className="text-xs text-red-500 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">
                {fileError || (upload.error instanceof Error ? upload.error.message : t("deal_action_failed"))}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center py-12 text-center text-muted-foreground">
            <Clock className="w-8 h-8 mb-2 opacity-30" />
            <p className="text-sm">{t("deal_agreement_waiting")}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SignatureCard({ deal }: { deal: DealRoomData }) {
  const { t } = useI18n();
  const sign = useSignDeal();
  const complete = useCompleteDeal();
  const [confirm, setConfirm] = useState<"sign" | "complete" | null>(null);
  const [actionError, setActionError] = useState("");

  const pending = sign.isPending || complete.isPending;
  const canSign = deal.canProviderSign || deal.canSmeSign;

  const stages = [
    t("deal_stage_draft"),
    t("deal_stage_provider_signed"),
    t("deal_stage_sme_signed"),
    t("deal_stage_completed"),
  ];

  const handleConfirm = () => {
    if (!confirm) return;
    setActionError("");
    const mutation = confirm === "sign" ? sign : complete;
    mutation.mutate({ applicationId: deal.applicationId }, {
      onSuccess: () => setConfirm(null),
      onError: err => setActionError(err instanceof Error ? err.message : t("deal_action_failed")),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <PenLine className="w-4 h-4" />
          {t("deal_signature_title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <StageTrack stages={stages} current={SIGN_STAGE_REACHED[deal.status]} />

        <div className="space-y-2">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{t("deal_signatures_status_title")}</p>
          {(["provider", "sme"] as const).map(party => {
            const sig = deal.signatures.find(s => s.party === party);
            return (
              <div key={party} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-muted/40 border border-border/50">
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 ${sig ? "bg-emerald-500/15 border-emerald-500/30" : "bg-muted border-border"}`}>
                  {sig ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Clock className="w-3.5 h-3.5 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{t(party === "provider" ? "deal_party_provider" : "deal_party_sme")}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {sig ? `${sig.signerName} · ${sig.organization}` : t("deal_party_not_signed")}
                  </p>
                </div>
                <div className="text-end flex-shrink-0">
                  {sig ? (
                    <>
                      <span className="text-[10px] uppercase tracking-wider text-emerald-500 block">{t("deal_party_signed_label")}</span>
                      <span className="text-xs text-muted-foreground tabular-nums">{format(new Date(sig.signedAt), "MMM d, yyyy · HH:mm")}</span>
                    </>
                  ) : (
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("deal_party_not_signed")}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {deal.fundingStatus === "funds_transferred" ? (
          <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-400">{t("deal_completed_title")}</p>
              <p className="text-xs text-muted-foreground">{t("deal_completed_msg")}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 flex-wrap">
            {canSign && (
              <Button className="gap-1.5" onClick={() => setConfirm("sign")}>
                <PenLine className="w-4 h-4" />
                {t("deal_sign_button")}
              </Button>
            )}
            {deal.canComplete && (
              <Button className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setConfirm("complete")}>
                <Banknote className="w-4 h-4" />
                {t("deal_complete_button")}
              </Button>
            )}
            {!canSign && !deal.canComplete && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="w-3.5 h-3.5" />
                <DealStatusBadge status={deal.status} />
              </p>
            )}
          </div>
        )}
      </CardContent>

      <Dialog open={confirm !== null} onOpenChange={open => { if (!open) { setConfirm(null); setActionError(""); } }}>
        <DialogContent className="max-w-md">
          {confirm && (
            <>
              <DialogHeader>
                <DialogTitle>{confirm === "sign" ? t("deal_sign_confirm_title") : t("deal_complete_confirm_title")}</DialogTitle>
                <DialogDescription>{confirm === "sign" ? t("deal_sign_confirm_msg") : t("deal_complete_confirm_msg")}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 pt-1">
                {actionError && (
                  <p className="text-xs text-red-500 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">{actionError}</p>
                )}
                <div className="flex gap-3">
                  <Button
                    className={`flex-1 ${confirm === "complete" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""}`}
                    onClick={handleConfirm}
                    disabled={pending}
                  >
                    {pending
                      ? confirm === "sign" ? t("deal_signing") : t("deal_completing")
                      : t("deal_confirm")}
                  </Button>
                  <Button variant="outline" onClick={() => { setConfirm(null); setActionError(""); }}>
                    {t("deal_cancel")}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function ActivityCard({ deal }: { deal: DealRoomData }) {
  const { t } = useI18n();
  const activities = [...deal.activities].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <History className="w-4 h-4" />
          {t("deal_activity_title")}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {activities.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">{t("deal_activity_empty")}</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableHead className="text-xs uppercase tracking-wider text-muted-foreground ps-6">{t("deal_activity_th_date")}</TableHead>
                <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">{t("deal_activity_th_user")}</TableHead>
                <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">{t("deal_activity_th_activity")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.map((entry, i) => (
                <TableRow key={`${entry.createdAt}-${i}`} className="border-b border-border/50 hover:bg-muted/30">
                  <TableCell className="ps-6 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                    {format(new Date(entry.createdAt), "MMM d, yyyy · HH:mm")}
                  </TableCell>
                  <TableCell className="text-sm font-medium">{entry.actor}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{entry.activity}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function FundingStatusCard({ deal }: { deal: DealRoomData }) {
  const { t } = useI18n();
  const steps = [
    t("deal_funding_pending_signatures"),
    t("deal_funding_awaiting_transfer"),
    t("deal_funding_funds_transferred"),
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Banknote className="w-4 h-4" />
          {t("deal_funding_title")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <StageTrack stages={steps} current={FUNDING_STAGE_REACHED[deal.fundingStatus]} />
      </CardContent>
    </Card>
  );
}

export default function DealRoom() {
  const { t } = useI18n();
  const [, smeParams] = useRoute("/sme/deals/:id");
  const [, bankParams] = useRoute("/bank/deals/:id");
  const [, govParams] = useRoute("/gov/deals/:id");
  const appId = parseInt(smeParams?.id ?? bankParams?.id ?? govParams?.id ?? "0", 10);

  const { data: deal, isLoading, error, refetch } = useGetDealRoom(appId > 0 ? appId : undefined, {
    query: { queryKey: getDealRoomQueryKey(appId) },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-6xl">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
        <Skeleton className="h-80" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (error || !deal) {
    const notReady = error instanceof ApiError && error.status === 409;
    return (
      <div className="max-w-6xl">
        <Link href={`/applications/${appId}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {t("deal_back_to_application")}
        </Link>
        <Card className="mt-4">
          <CardContent className="flex flex-col items-center py-16 text-center">
            {notReady ? (
              <>
                <Lock className="w-10 h-10 mb-3 text-muted-foreground opacity-30" />
                <p className="font-semibold">{t("deal_room_title")}</p>
                <p className="text-sm text-muted-foreground mt-1">{t("deal_not_ready")}</p>
              </>
            ) : (
              <>
                <FileText className="w-10 h-10 mb-3 text-muted-foreground opacity-30" />
                <p className="text-sm text-muted-foreground">
                  {error instanceof Error ? error.message : t("deal_load_error")}
                </p>
                <Button size="sm" variant="outline" className="mt-4" onClick={() => refetch()}>
                  {t("deal_retry")}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center gap-3">
        <Link href={`/applications/${deal.applicationId}`}>
          <button className="p-1.5 rounded-md hover:bg-muted transition-colors" aria-label={t("deal_back_to_application")}>
            <ArrowLeft className="w-4 h-4 text-muted-foreground rtl:rotate-180" />
          </button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl font-bold">{t("deal_room_title")} · #{deal.applicationId}</h1>
            <DealStatusBadge status={deal.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{t("deal_room_subtitle")}</p>
        </div>
      </div>

      <Reveal className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SummaryCard deal={deal} />
        <ProviderCard deal={deal} />
      </Reveal>

      <AgreementCard deal={deal} />
      <SignatureCard deal={deal} />
      <ActivityCard deal={deal} />
      <FundingStatusCard deal={deal} />
    </div>
  );
}
