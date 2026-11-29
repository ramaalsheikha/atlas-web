import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useCreateCompany } from "@/api";
import { useQueryClient } from "@tanstack/react-query";
import { getListCompaniesQueryKey } from "@/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";

const INDUSTRIES = [
  "Manufacturing", "Food Processing", "Agriculture", "Retail", "Wholesale",
  "Healthcare", "Education", "Construction", "Technology", "Hospitality",
  "Tourism", "Transportation", "Logistics", "Pharmaceuticals",
  "Professional Services", "Engineering", "Media", "Real Estate",
  "Textiles", "Renewable Energy", "Financial Services", "Import & Export",
  "Food & Beverage", "Other"
];

const GOVERNORATES = [
  "Amman", "Zarqa", "Irbid", "Aqaba", "Madaba", "Balqa",
  "Jerash", "Ajloun", "Karak", "Tafileh", "Ma'an", "Mafraq"
];

const COMPANY_TYPES = [
  "Sole Proprietorship",
  "Limited Liability Company (LLC)",
  "Private Shareholding Company",
  "Public Shareholding Company",
  "General Partnership",
  "Limited Partnership",
  "Non-Profit Organization",
  "Startup",
  "Family Business",
];

export default function NewCompany() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const createCompany = useCreateCompany();

  const [form, setForm] = useState({
    name: "", registrationNumber: "", industry: "", sector: "",
    governorate: "", companyType: "",
    foundedYear: "", employeeCount: "", annualRevenue: "", website: "", description: ""
  });

  const update = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    createCompany.mutate({
      data: {
        name: form.name,
        registrationNumber: form.registrationNumber || undefined,
        industry: form.industry,
        sector: form.sector || undefined,
        country: "Jordan",
        foundedYear: form.foundedYear ? parseInt(form.foundedYear) : undefined,
        employeeCount: form.employeeCount ? parseInt(form.employeeCount) : undefined,
        annualRevenue: form.annualRevenue ? parseFloat(form.annualRevenue) : undefined,
        website: form.website || undefined,
        description: form.description || undefined,
      }
    }, {
      onSuccess: (company) => {
        queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
        setLocation(`/companies/${company.id}`);
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href="/companies">
          <button className="p-1.5 rounded-md hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4 text-muted-foreground" />
          </button>
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Register Company</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Add a Jordanian company to the Atlas platform</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader><CardTitle className="text-sm">Company Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Company Name *</Label>
                <Input id="name" value={form.name} onChange={e => update("name", e.target.value)} required placeholder="e.g. Al-Quds Manufacturing LLC" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg">Commercial Registration No.</Label>
                <Input id="reg" value={form.registrationNumber} onChange={e => update("registrationNumber", e.target.value)} placeholder="e.g. 12345-2019" />
              </div>

              <div className="space-y-1.5">
                <Label>Company Type *</Label>
                <Select value={form.companyType} onValueChange={v => update("companyType", v)}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {COMPANY_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Governorate *</Label>
                <Select value={form.governorate} onValueChange={v => update("governorate", v)}>
                  <SelectTrigger><SelectValue placeholder="Select governorate" /></SelectTrigger>
                  <SelectContent>
                    {GOVERNORATES.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Industry *</Label>
                <Select value={form.industry} onValueChange={v => update("industry", v)} required>
                  <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                  <SelectContent>
                    {INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sector">Sub-sector</Label>
                <Input id="sector" value={form.sector} onChange={e => update("sector", e.target.value)} placeholder="e.g. Plastics, Dairy, Software" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="founded">Year Established</Label>
                <Input id="founded" type="number" value={form.foundedYear} onChange={e => update("foundedYear", e.target.value)} placeholder="e.g. 2010" min="1900" max={new Date().getFullYear()} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="employees">Number of Employees</Label>
                <Input id="employees" type="number" value={form.employeeCount} onChange={e => update("employeeCount", e.target.value)} placeholder="e.g. 45" min="1" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="revenue">Annual Revenue (JOD)</Label>
                <Input id="revenue" type="number" value={form.annualRevenue} onChange={e => update("annualRevenue", e.target.value)} placeholder="e.g. 500000" min="0" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="website">Website</Label>
                <Input id="website" value={form.website} onChange={e => update("website", e.target.value)} placeholder="https://example.jo" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="desc">Business Description</Label>
                <Textarea id="desc" value={form.description} onChange={e => update("description", e.target.value)} placeholder="Describe the company's main activities, products, and market..." rows={3} />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={createCompany.isPending || !form.name || !form.industry}>
                {createCompany.isPending ? "Registering..." : "Register Company"}
              </Button>
              <Link href="/companies">
                <Button type="button" variant="outline">Cancel</Button>
              </Link>
            </div>
            {createCompany.isError && (
              <p className="text-sm text-destructive">Failed to register company. Please try again.</p>
            )}
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
