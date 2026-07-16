import React, { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Download, Eye, Loader2 } from "lucide-react";


export default function PatientMedicalRecords() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("labs");

  // Queries
  const labsQuery = trpc.labPrescription.getPatientLabs.useQuery(
    { patientId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  const prescriptionsQuery = trpc.labPrescription.getPatientPrescriptions.useQuery(
    { patientId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  const activePrescriptionsQuery = trpc.labPrescription.getActivePrescriptions.useQuery(
    { patientId: user?.id || 0 },
    { enabled: !!user?.id }
  );

  // Check authorization
  if (!user || user.role === "admin") {
    return (
      <div className="container py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You do not have permission to access medical records.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const getLabStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "abnormal":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPrescriptionStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getLabTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      blood_test: "Blood Test",
      urine_test: "Urine Test",
      imaging: "Imaging",
      ecg: "ECG",
      ultrasound: "Ultrasound",
      ct_scan: "CT Scan",
      mri: "MRI",
      pathology: "Pathology",
      other: "Other",
    };
    return labels[type] || type;
  };

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Medical Records</h1>
        <p className="text-gray-600 mt-2">View your lab results and prescriptions</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="labs">Lab Results</TabsTrigger>
          <TabsTrigger value="prescriptions">All Prescriptions</TabsTrigger>
          <TabsTrigger value="active">Active Prescriptions</TabsTrigger>
        </TabsList>

        {/* Lab Results Tab */}
        <TabsContent value="labs" className="space-y-6">
          {labsQuery.isLoading ? (
            <Card>
              <CardContent className="py-12 flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </CardContent>
            </Card>
          ) : labsQuery.data && labsQuery.data.length > 0 ? (
            <div className="space-y-4">
              {labsQuery.data.map((lab: any) => (
                <Card key={lab.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{lab.labName}</CardTitle>
                        <CardDescription>
                          {getLabTypeLabel(lab.labType)} • {lab.psychiatristId ? "Provider: " + lab.psychiatristId : ""}
                        </CardDescription>
                      </div>
                      <Badge className={getLabStatusColor(lab.status)}>
                        {lab.status.charAt(0).toUpperCase() + lab.status.slice(1)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {lab.results && (
                        <div>
                          <p className="text-sm font-medium text-gray-600">Results</p>
                          <p className="text-base">{lab.results}</p>
                        </div>
                      )}
                      {lab.normalRange && (
                        <div>
                          <p className="text-sm font-medium text-gray-600">Normal Range</p>
                          <p className="text-base">{lab.normalRange}</p>
                        </div>
                      )}
                      {lab.testDate && (
                        <div>
                          <p className="text-sm font-medium text-gray-600">Test Date</p>
                          <p className="text-base">
                            {new Date(lab.testDate).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {lab.resultDate && (
                        <div>
                          <p className="text-sm font-medium text-gray-600">Result Date</p>
                          <p className="text-base">
                            {new Date(lab.resultDate).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {lab.notes && (
                      <div className="pt-2 border-t">
                        <p className="text-sm font-medium text-gray-600">Notes</p>
                        <p className="text-sm text-gray-700 mt-1">{lab.notes}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      {lab.reportUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={lab.reportUrl} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4 mr-2" />
                            Download Report
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">No lab results found</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* All Prescriptions Tab */}
        <TabsContent value="prescriptions" className="space-y-6">
          {prescriptionsQuery.isLoading ? (
            <Card>
              <CardContent className="py-12 flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </CardContent>
            </Card>
          ) : prescriptionsQuery.data && prescriptionsQuery.data.length > 0 ? (
            <div className="space-y-4">
              {prescriptionsQuery.data.map((prescription: any) => (
                <Card key={prescription.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{prescription.medicationName}</CardTitle>
                        <CardDescription>
                          {prescription.dosage} • {prescription.frequency}
                        </CardDescription>
                      </div>
                      <Badge className={getPrescriptionStatusColor(prescription.status)}>
                        {prescription.status.charAt(0).toUpperCase() + prescription.status.slice(1)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Duration</p>
                        <p className="text-base">{prescription.duration}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Refills</p>
                        <p className="text-base">{prescription.refills}</p>
                      </div>
                      {prescription.instructions && (
                        <div className="md:col-span-2">
                          <p className="text-sm font-medium text-gray-600">Instructions</p>
                          <p className="text-base">{prescription.instructions}</p>
                        </div>
                      )}
                      {prescription.expiryDate && (
                        <div>
                          <p className="text-sm font-medium text-gray-600">Expiry Date</p>
                          <p className="text-base">
                            {new Date(prescription.expiryDate).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {prescription.notes && (
                      <div className="pt-2 border-t">
                        <p className="text-sm font-medium text-gray-600">Notes</p>
                        <p className="text-sm text-gray-700 mt-1">{prescription.notes}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      {prescription.prescriptionUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={prescription.prescriptionUrl} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4 mr-2" />
                            Download Prescription
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">No prescriptions found</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Active Prescriptions Tab */}
        <TabsContent value="active" className="space-y-6">
          {activePrescriptionsQuery.isLoading ? (
            <Card>
              <CardContent className="py-12 flex justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </CardContent>
            </Card>
          ) : activePrescriptionsQuery.data && activePrescriptionsQuery.data.length > 0 ? (
            <div className="space-y-4">
              {activePrescriptionsQuery.data.map((prescription: any) => (
                <Card key={prescription.id} className="border-blue-200 bg-blue-50 hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{prescription.medicationName}</CardTitle>
                        <CardDescription>
                          {prescription.dosage} • {prescription.frequency}
                        </CardDescription>
                      </div>
                      <Badge className="bg-blue-600 text-white">Active</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Duration</p>
                        <p className="text-base">{prescription.duration}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Refills Remaining</p>
                        <p className="text-base font-semibold text-blue-600">{prescription.refills}</p>
                      </div>
                      {prescription.instructions && (
                        <div className="md:col-span-2">
                          <p className="text-sm font-medium text-gray-600">Instructions</p>
                          <p className="text-base">{prescription.instructions}</p>
                        </div>
                      )}
                      {prescription.expiryDate && (
                        <div>
                          <p className="text-sm font-medium text-gray-600">Expires</p>
                          <p className="text-base">
                            {new Date(prescription.expiryDate).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {prescription.notes && (
                      <div className="pt-2 border-t border-blue-200">
                        <p className="text-sm font-medium text-gray-600">Notes</p>
                        <p className="text-sm text-gray-700 mt-1">{prescription.notes}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      {prescription.prescriptionUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={prescription.prescriptionUrl} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4 mr-2" />
                            Download Prescription
                          </a>
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-gray-500">No active prescriptions</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
