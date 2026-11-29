import { useState, useRef } from "react";
import { useCreateDocument, useMyCompanyId, type DocumentType } from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { getListDocumentsQueryKey } from "@/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, X } from "lucide-react";

interface Props {
  companyId?: number;
  open: boolean;
  onClose: () => void;
}

const DOC_TYPES = [
  { value: "income_statement", label: "Income Statement" },
  { value: "balance_sheet", label: "Balance Sheet" },
  { value: "cash_flow_statement", label: "Cash Flow Statement" },
  { value: "bank_statement", label: "Bank Statement" },
  { value: "commercial_registration", label: "Commercial Registration" },
  { value: "tax_clearance", label: "Tax Clearance" },
  { value: "social_security_report", label: "Social Security Report" },
  { value: "payroll_summary", label: "Payroll Summary" },
  { value: "electricity_bill", label: "Electricity Bill" },
  { value: "water_bill", label: "Water Bill" },
  { value: "fuel_invoice", label: "Fuel Invoice" },
  { value: "waste_report", label: "Waste Management Report" },
  { value: "municipality_license", label: "Municipality License" },
  { value: "employee_id", label: "Employee ID" },
  { value: "owner_id", label: "Owner ID" },
  { value: "other", label: "Other" },
];

export default function DocumentUpload({ companyId: companyIdProp, open, onClose }: Props) {
  const myCompanyId = useMyCompanyId();
  const companyId = companyIdProp ?? myCompanyId;
  const queryClient = useQueryClient();
  const createDoc = useCreateDocument();
  const inputRef = useRef<HTMLInputElement>(null);

  const [docType, setDocType] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);

  const addFiles = (newFiles: FileList | null) => {
    if (!newFiles) return;
    setFiles(prev => [...prev, ...Array.from(newFiles)]);
  };

  const removeFile = (idx: number) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleSubmit = async () => {
    if (!docType || files.length === 0 || !companyId) return;
    for (const file of files) {
      await new Promise<void>((resolve) => {
        createDoc.mutate({
          data: {
            companyId,
            name: file.name,
            type: docType as DocumentType,
            file,
          }
        }, {
          onSuccess: () => resolve(),
          onError: () => resolve(),
        });
      });
    }
    queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
    setFiles([]);
    setDocType("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Documents</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Document Type</Label>
            <Select value={docType} onValueChange={setDocType}>
              <SelectTrigger>
                <SelectValue placeholder="Select document type" />
              </SelectTrigger>
              <SelectContent>
                {DOC_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/30"
            }`}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" multiple className="hidden" accept=".pdf,.xlsx,.csv,.png,.jpg,.jpeg" onChange={e => addFiles(e.target.files)} />
            <Upload className={`w-8 h-8 mx-auto mb-2 ${dragging ? "text-primary" : "text-muted-foreground"}`} />
            <p className="text-sm font-medium">Drop files here or click to browse</p>
            <p className="text-xs text-muted-foreground mt-1">PDF, Excel, CSV, PNG, JPG supported</p>
          </div>

          {files.length > 0 && (
            <div className="space-y-2">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 border border-border">
                  <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button onClick={() => removeFile(idx)} className="text-muted-foreground hover:text-destructive">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <Button
              onClick={handleSubmit}
              disabled={!docType || files.length === 0 || !companyId || createDoc.isPending}
              className="flex-1"
            >
              {createDoc.isPending ? "Uploading..." : `Upload ${files.length > 0 ? `${files.length} File${files.length > 1 ? "s" : ""}` : ""}`}
            </Button>
            <Button variant="outline" onClick={onClose}>Cancel</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
