import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  useMyCompany, getMyCompanyQueryKey,
  useListDocuments, getListDocumentsQueryKey,
  useUpdateCompany,
} from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, UserCircle, FileText, ExternalLink } from "lucide-react";
import { API_BASE } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { toast } from "@/hooks/use-toast";

interface OwnerField {
  key: string;
  label: string;
  labelAr: string;
  type: "text" | "email" | "tel";
  placeholder: string;
  readonly?: boolean;
  patchKey?: "ownerFullName" | "ownerEmail" | "ownerPhone" | "ownerJobTitle";
}

const OWNER_FIELDS: OwnerField[] = [
  { key: "ownerFullName", label: "Owner full name", labelAr: "الاسم الكامل للمالك", type: "text", placeholder: "Full name", patchKey: "ownerFullName" },
  { key: "ownerJobTitle", label: "Job title", labelAr: "المسمى الوظيفي", type: "text", placeholder: "Job title", patchKey: "ownerJobTitle" },
  { key: "ownerNationalId", label: "National ID", labelAr: "الرقم الوطني", type: "text", placeholder: "10-digit national ID", readonly: true },
  { key: "ownerEmail", label: "Owner email", labelAr: "بريد المالك الإلكتروني", type: "email", placeholder: "owner@example.com", patchKey: "ownerEmail" },
  { key: "ownerPhone", label: "Owner phone / mobile", labelAr: "هاتف المالك", type: "tel", placeholder: "+962…", patchKey: "ownerPhone" },
];

export default function OwnerProfile() {
  const { lang } = useI18n();
  const queryClient = useQueryClient();
  const { data: company, isLoading } = useMyCompany({
    query: { queryKey: getMyCompanyQueryKey() }
  });
  const companyId = company?.id;
  const { data: docs } = useListDocuments({ companyId }, {
    query: { enabled: companyId != null, queryKey: getListDocumentsQueryKey({ companyId }) }
  });
  const updateCompany = useUpdateCompany();

  const [form, setForm] = useState<Record<string, string>>({});
  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  useEffect(() => {
    if (company) {
      setForm({
        ownerFullName: company.ownerFullName ?? "",
        ownerJobTitle: company.ownerJobTitle ?? "",
        ownerNationalId: company.ownerNationalId ?? "",
        ownerEmail: company.ownerEmail ?? "",
        ownerPhone: company.ownerPhone ?? "",
      });
    }
  }, [company]);

  const handleSave = () => {
    if (companyId == null) return;
    updateCompany.mutate({
      id: companyId,
      data: {
        ownerFullName: form.ownerFullName,
        ownerJobTitle: form.ownerJobTitle,
        ownerEmail: form.ownerEmail,
        ownerPhone: form.ownerPhone,
      },
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getMyCompanyQueryKey() });
        toast({
          title: lang === "ar" ? "تم الحفظ" : "Saved",
          description: lang === "ar" ? "تم تحديث بيانات المالك." : "Owner details updated.",
        });
      },
      onError: (err: unknown) => toast({
        title: lang === "ar" ? "فشل الحفظ" : "Save failed",
        description: err instanceof Error ? err.message : (lang === "ar" ? "تعذر تحديث البيانات." : "Could not update owner details."),
        variant: "destructive",
      }),
    });
  };

  const idDocument = (companyId == null ? [] : docs ?? [])
    .filter(d => d.type === "owner_id" && d.companyId === companyId)
    .sort((a, b) => {
      const byDate = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return byDate !== 0 ? byDate : b.id - a.id;
    })[0];

  const inputClass = "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring transition-all";

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        {companyId != null ? (
          <Link href={`/companies/${companyId}`}>
            <button className="p-1.5 rounded-md hover:bg-muted transition-colors">
              <ArrowLeft className="w-4 h-4 text-muted-foreground" />
            </button>
          </Link>
        ) : null}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <UserCircle className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight">{lang === "ar" ? "ملف المالك" : "Owner Profile"}</h1>
            <p className="text-sm text-muted-foreground">
              {lang === "ar" ? "بيانات المالك من التسجيل" : "Owner details from registration"}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{lang === "ar" ? "بيانات المالك" : "Owner Information"}</CardTitle>
          <CardDescription>
            {lang === "ar" ? "المعلومات الشخصية للمالك المسجّل" : "Personal information of the registered owner"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {OWNER_FIELDS.map(field => (
              <div key={field.key}>
                <label htmlFor={`owner-${field.key}`} className="block text-sm font-medium mb-1.5">
                  {lang === "ar" ? field.labelAr : field.label}
                </label>
                <input
                  id={`owner-${field.key}`}
                  type={field.type}
                  value={form[field.key] ?? ""}
                  placeholder={field.placeholder}
                  readOnly={field.readonly}
                  onChange={e => update(field.key, e.target.value)}
                  className={`${inputClass}${field.readonly ? " opacity-60 cursor-not-allowed" : ""}`}
                />
                {field.readonly && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {lang === "ar" ? "لا يمكن تعديل الرقم الوطني" : "National ID cannot be changed"}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-end pt-2">
            <Button size="sm" className="gap-1.5" onClick={handleSave} disabled={updateCompany.isPending}>
              {updateCompany.isPending
                ? (lang === "ar" ? "جارٍ الحفظ…" : "Saving…")
                : (lang === "ar" ? "حفظ التغييرات" : "Save changes")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{lang === "ar" ? "مستندات المالك" : "Owner Documents"}</CardTitle>
          <CardDescription>
            {lang === "ar" ? "الهوية الشخصية المرفوعة عند التسجيل" : "Personal ID uploaded during registration"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!idDocument ? (
            <div className="text-center text-muted-foreground py-10">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">{lang === "ar" ? "لا توجد مستندات هوية" : "No ID documents on file"}</p>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{idDocument.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{idDocument.status}</p>
                </div>
              </div>
              {idDocument.fileUrl ? (
                <a
                  href={`${API_BASE}${idDocument.fileUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline flex-shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {lang === "ar" ? "عرض" : "View"}
                </a>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
