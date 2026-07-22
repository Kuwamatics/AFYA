import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, Download, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function PharmacyImportAdmin() {
  const { user } = useAuth();
  const [csvData, setCsvData] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("import");

  const importMutation = trpc.pharmacyImport.importPharmaciesFromCSV.useMutation();
  const statsQuery = trpc.pharmacyImport.getImportStats.useQuery();
  const pendingQuery = trpc.pharmacyImport.getPendingPharmacies.useQuery();
  const exportMutation = trpc.pharmacyImport.exportPharmaciesAsCSV.useMutation();

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-20 text-center">
          <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">Access Denied</h2>
          <p className="text-muted-foreground">Only admins can access this page.</p>
        </div>
      </div>
    );
  }

  const handleImport = async () => {
    if (!csvData.trim()) {
      toast.error("Please paste CSV data");
      return;
    }

    setIsLoading(true);
    try {
      const result = await importMutation.mutateAsync({
        csvData,
        overwrite: false,
      });

      toast.success(`Imported ${result.inserted} pharmacies successfully!`);
      setCsvData("");
      statsQuery.refetch();
      pendingQuery.refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Import failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const result = await exportMutation.mutateAsync();
      const element = document.createElement("a");
      element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(result.csv));
      element.setAttribute("download", `pharmacies-${new Date().toISOString().split("T")[0]}.csv`);
      element.style.display = "none";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success(`Exported ${result.count} pharmacies`);
    } catch (error) {
      toast.error("Export failed");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Pharmacy Import Management</h1>
          <p className="text-muted-foreground">Import and manage pharmacies from Kenya Pharmacy Board database</p>
        </div>

        {/* Stats */}
        {statsQuery.data && (
          <div className="grid gap-4 md:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Pharmacies</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{statsQuery.data.total}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Verified</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{statsQuery.data.verified}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Active</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{statsQuery.data.active}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{statsQuery.data.pending}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="import">Import</TabsTrigger>
            <TabsTrigger value="pending">Pending Verification</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>

          {/* Import Tab */}
          <TabsContent value="import" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Import Pharmacies from CSV
                </CardTitle>
                <CardDescription>
                  Paste CSV data with columns: name, address, city, region, phone, email, website, licenseNumber, licenseExpiryDate
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    CSV must have headers in the first row. Required fields: name, address, city, region, phone
                  </AlertDescription>
                </Alert>

                <textarea
                  value={csvData}
                  onChange={(e) => setCsvData(e.target.value)}
                  placeholder="Paste CSV data here..."
                  className="w-full h-64 p-3 border rounded-md font-mono text-sm"
                  disabled={isLoading}
                />

                <div className="flex gap-2">
                  <Button onClick={handleImport} disabled={isLoading || !csvData.trim()}>
                    {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Import Pharmacies
                  </Button>
                  <Button variant="outline" onClick={() => setCsvData("")}>
                    Clear
                  </Button>
                </div>

                {importMutation.data && (
                  <Alert className="bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Successfully imported {importMutation.data.inserted} of {importMutation.data.total} pharmacies
                      {importMutation.data.errors && (
                        <div className="mt-2 text-sm">
                          <p className="font-semibold">Errors:</p>
                          {importMutation.data.errors.slice(0, 5).map((err, i) => (
                            <p key={i}>{err}</p>
                          ))}
                        </div>
                      )}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pending Tab */}
          <TabsContent value="pending" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pharmacies Pending Verification</CardTitle>
                <CardDescription>Review and verify pharmacies before they go live</CardDescription>
              </CardHeader>
              <CardContent>
                {pendingQuery.isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : pendingQuery.data && pendingQuery.data.length > 0 ? (
                  <div className="space-y-3">
                    {pendingQuery.data.map((pharmacy) => (
                      <div key={pharmacy.id} className="p-4 border rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold">{pharmacy.name}</h3>
                            <p className="text-sm text-muted-foreground">{pharmacy.address}</p>
                          </div>
                          <Badge variant="outline">Pending</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                          <div>
                            <span className="text-muted-foreground">City:</span> {pharmacy.city}
                          </div>
                          <div>
                            <span className="text-muted-foreground">Phone:</span> {pharmacy.phone}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="default" disabled>
                            Verify
                          </Button>
                          <Button size="sm" variant="destructive" disabled>
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No pending pharmacies</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Export Tab */}
          <TabsContent value="export" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export Pharmacies
                </CardTitle>
                <CardDescription>Download all pharmacies as CSV file</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={handleExport} disabled={exportMutation.isPending}>
                  {exportMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Export as CSV
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
