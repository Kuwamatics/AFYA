import { useState, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("labs");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [labReportFile, setLabReportFile] = useState<File | null>(null);
  const [labReportUploading, setLabReportUploading] = useState(false);
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionUploading, setPrescriptionUploading] = useState(false);

  // Lab submission form state
  const [labForm, setLabForm] = useState({
    patientId: "",
    appointmentId: "",
    labName: "",
    labType: "blood_test",
    results: "",
    normalRange: "",
    status: "pending",
    reportUrl: "",
    fileKey: "",
    testDate: "",
    resultDate: "",
    notes: "",
  });

  // Prescription submission form state
  const [prescriptionForm, setPrescriptionForm] = useState({
    patientId: "",
    appointmentId: "",
    medicationName: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
    refills: "0",
    prescriptionUrl: "",
    fileKey: "",
    expiryDate: "",
    notes: "",
  });

  // tRPC mutations
  const submitLabMutation = trpc.labPrescription.submitLab.useMutation();
  const submitPrescriptionMutation = trpc.labPrescription.submitPrescription.useMutation();
  const uploadDocumentMutation = trpc.documents.upload.useMutation();

  const handleLabReportUpload = async (file: File) => {
    if (!file) return;
    setLabReportUploading(true);
    try {
      const buffer = await file.arrayBuffer();
      const timestamp = Date.now();
      const result = await uploadDocumentMutation.mutateAsync({
        providerId: user?.id || 0,
        fileName: `lab-report-${timestamp}.${file.name.split('.').pop()}`,
        mimeType: file.type,
        fileBuffer: new Uint8Array(buffer) as any,
      });
      if (result.success) {
        setLabForm({ ...labForm, reportUrl: `/manus-storage/lab-report-${timestamp}`, fileKey: `lab-report-${timestamp}` });
        setSuccessMessage("Lab report uploaded successfully!");
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to upload lab report");
    } finally {
      setLabReportUploading(false);
      setLabReportFile(null);
    }
  };

  const handlePrescriptionFileUpload = async (file: File) => {
    if (!file) return;
    setPrescriptionUploading(true);
    try {
      const buffer = await file.arrayBuffer();
      const timestamp = Date.now();
      const result = await uploadDocumentMutation.mutateAsync({
        providerId: user?.id || 0,
        fileName: `prescription-${timestamp}.${file.name.split('.').pop()}`,
        mimeType: file.type,
        fileBuffer: new Uint8Array(buffer) as any,
      });
      if (result.success) {
        setPrescriptionForm({ ...prescriptionForm, prescriptionUrl: `/manus-storage/prescription-${timestamp}`, fileKey: `prescription-${timestamp}` });
        setSuccessMessage("Prescription file uploaded successfully!");
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to upload prescription file");
    } finally {
      setPrescriptionUploading(false);
      setPrescriptionFile(null);
    }
  };

  // Check authorization
  if (!user || (user.role !== "psychiatrist" && user.role !== "admin")) {
    return (
      <div className="container py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You do not have permission to access the provider dashboard.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const handleLabSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await submitLabMutation.mutateAsync({
        patientId: parseInt(labForm.patientId),
        appointmentId: labForm.appointmentId ? parseInt(labForm.appointmentId) : undefined,
        labName: labForm.labName,
        labType: labForm.labType as any,
        results: labForm.results || undefined,
        normalRange: labForm.normalRange || undefined,
        status: labForm.status as any,
        reportUrl: labForm.reportUrl || undefined,
        fileKey: labForm.fileKey || undefined,
        testDate: labForm.testDate ? new Date(labForm.testDate) : undefined,
        resultDate: labForm.resultDate ? new Date(labForm.resultDate) : undefined,
        notes: labForm.notes || undefined,
      });

      setSuccessMessage("Lab result submitted successfully!");
      setLabForm({
        patientId: "",
        appointmentId: "",
        labName: "",
        labType: "blood_test",
        results: "",
        normalRange: "",
        status: "pending",
        reportUrl: "",
        fileKey: "",
        testDate: "",
        resultDate: "",
        notes: "",
      });

      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to submit lab result");
    }
  };

  const handlePrescriptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await submitPrescriptionMutation.mutateAsync({
        patientId: parseInt(prescriptionForm.patientId),
        appointmentId: prescriptionForm.appointmentId
          ? parseInt(prescriptionForm.appointmentId)
          : undefined,
        medicationName: prescriptionForm.medicationName,
        dosage: prescriptionForm.dosage,
        frequency: prescriptionForm.frequency,
        duration: prescriptionForm.duration,
        instructions: prescriptionForm.instructions || undefined,
        refills: parseInt(prescriptionForm.refills),
        prescriptionUrl: prescriptionForm.prescriptionUrl || undefined,
        fileKey: prescriptionForm.fileKey || undefined,
        expiryDate: prescriptionForm.expiryDate ? new Date(prescriptionForm.expiryDate) : undefined,
        notes: prescriptionForm.notes || undefined,
      });

      setSuccessMessage("Prescription submitted successfully!");
      setPrescriptionForm({
        patientId: "",
        appointmentId: "",
        medicationName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
        refills: "0",
        prescriptionUrl: "",
        fileKey: "",
        expiryDate: "",
        notes: "",
      });

      setTimeout(() => setSuccessMessage(""), 5000);
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to submit prescription");
    }
  };

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Provider Dashboard</h1>
        <p className="text-gray-600 mt-2">Submit labs and prescriptions for your patients</p>
      </div>

      {successMessage && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
        </Alert>
      )}

      {errorMessage && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="labs">Submit Lab Results</TabsTrigger>
          <TabsTrigger value="prescriptions">Submit Prescriptions</TabsTrigger>
        </TabsList>

        {/* Labs Tab */}
        <TabsContent value="labs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Submit Lab Result</CardTitle>
              <CardDescription>
                Add a lab test result for your patient
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLabSubmit} className="space-y-6">
                {/* Patient ID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lab-patient-id">Patient ID *</Label>
                    <Input
                      id="lab-patient-id"
                      type="number"
                      placeholder="Enter patient ID"
                      value={labForm.patientId}
                      onChange={(e) => setLabForm({ ...labForm, patientId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lab-appointment-id">Appointment ID (Optional)</Label>
                    <Input
                      id="lab-appointment-id"
                      type="number"
                      placeholder="Enter appointment ID"
                      value={labForm.appointmentId}
                      onChange={(e) => setLabForm({ ...labForm, appointmentId: e.target.value })}
                    />
                  </div>
                </div>

                {/* Lab Name and Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lab-name">Lab Name *</Label>
                    <Input
                      id="lab-name"
                      placeholder="e.g., Blood Test, Urinalysis"
                      value={labForm.labName}
                      onChange={(e) => setLabForm({ ...labForm, labName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lab-type">Lab Type *</Label>
                    <Select value={labForm.labType} onValueChange={(value) => setLabForm({ ...labForm, labType: value })}>
                      <SelectTrigger id="lab-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="blood_test">Blood Test</SelectItem>
                        <SelectItem value="urine_test">Urine Test</SelectItem>
                        <SelectItem value="imaging">Imaging</SelectItem>
                        <SelectItem value="ecg">ECG</SelectItem>
                        <SelectItem value="ultrasound">Ultrasound</SelectItem>
                        <SelectItem value="ct_scan">CT Scan</SelectItem>
                        <SelectItem value="mri">MRI</SelectItem>
                        <SelectItem value="pathology">Pathology</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Results and Normal Range */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lab-results">Results</Label>
                    <Input
                      id="lab-results"
                      placeholder="e.g., Normal, Elevated"
                      value={labForm.results}
                      onChange={(e) => setLabForm({ ...labForm, results: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lab-normal-range">Normal Range</Label>
                    <Input
                      id="lab-normal-range"
                      placeholder="e.g., 70-100 mg/dL"
                      value={labForm.normalRange}
                      onChange={(e) => setLabForm({ ...labForm, normalRange: e.target.value })}
                    />
                  </div>
                </div>

                {/* Status and Dates */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lab-status">Status *</Label>
                    <Select value={labForm.status} onValueChange={(value) => setLabForm({ ...labForm, status: value })}>
                      <SelectTrigger id="lab-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="abnormal">Abnormal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lab-test-date">Test Date</Label>
                    <Input
                      id="lab-test-date"
                      type="date"
                      value={labForm.testDate}
                      onChange={(e) => setLabForm({ ...labForm, testDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lab-result-date">Result Date</Label>
                    <Input
                      id="lab-result-date"
                      type="date"
                      value={labForm.resultDate}
                      onChange={(e) => setLabForm({ ...labForm, resultDate: e.target.value })}
                    />
                  </div>
                </div>

                {/* File URLs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lab-report-url">Report URL</Label>
                    <Input
                      id="lab-report-url"
                      type="url"
                      placeholder="https://example.com/report.pdf"
                      value={labForm.reportUrl}
                      onChange={(e) => setLabForm({ ...labForm, reportUrl: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lab-file-key">File Key (S3)</Label>
                    <Input
                      id="lab-file-key"
                      placeholder="S3 file key"
                      value={labForm.fileKey}
                      onChange={(e) => setLabForm({ ...labForm, fileKey: e.target.value })}
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="lab-notes">Notes</Label>
                  <Textarea
                    id="lab-notes"
                    placeholder="Additional notes about the lab result..."
                    value={labForm.notes}
                    onChange={(e) => setLabForm({ ...labForm, notes: e.target.value })}
                    rows={4}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitLabMutation.isPending}
                  className="w-full"
                >
                  {submitLabMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Lab Result"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Prescriptions Tab */}
        <TabsContent value="prescriptions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Submit Prescription</CardTitle>
              <CardDescription>
                Issue a prescription for your patient
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePrescriptionSubmit} className="space-y-6">
                {/* Patient ID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rx-patient-id">Patient ID *</Label>
                    <Input
                      id="rx-patient-id"
                      type="number"
                      placeholder="Enter patient ID"
                      value={prescriptionForm.patientId}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patientId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rx-appointment-id">Appointment ID (Optional)</Label>
                    <Input
                      id="rx-appointment-id"
                      type="number"
                      placeholder="Enter appointment ID"
                      value={prescriptionForm.appointmentId}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, appointmentId: e.target.value })}
                    />
                  </div>
                </div>

                {/* Medication Name */}
                <div className="space-y-2">
                  <Label htmlFor="rx-medication">Medication Name *</Label>
                  <Input
                    id="rx-medication"
                    placeholder="e.g., Sertraline, Fluoxetine"
                    value={prescriptionForm.medicationName}
                    onChange={(e) => setPrescriptionForm({ ...prescriptionForm, medicationName: e.target.value })}
                    required
                  />
                </div>

                {/* Dosage, Frequency, Duration */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rx-dosage">Dosage *</Label>
                    <Input
                      id="rx-dosage"
                      placeholder="e.g., 50mg"
                      value={prescriptionForm.dosage}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rx-frequency">Frequency *</Label>
                    <Input
                      id="rx-frequency"
                      placeholder="e.g., Once daily"
                      value={prescriptionForm.frequency}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, frequency: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rx-duration">Duration *</Label>
                    <Input
                      id="rx-duration"
                      placeholder="e.g., 30 days"
                      value={prescriptionForm.duration}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, duration: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Instructions and Refills */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rx-instructions">Instructions</Label>
                    <Input
                      id="rx-instructions"
                      placeholder="e.g., Take with food"
                      value={prescriptionForm.instructions}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, instructions: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rx-refills">Refills</Label>
                    <Input
                      id="rx-refills"
                      type="number"
                      placeholder="0"
                      value={prescriptionForm.refills}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, refills: e.target.value })}
                    />
                  </div>
                </div>

                {/* File URLs and Expiry */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rx-url">Prescription URL</Label>
                    <Input
                      id="rx-url"
                      type="url"
                      placeholder="https://example.com/rx.pdf"
                      value={prescriptionForm.prescriptionUrl}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, prescriptionUrl: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rx-file-key">File Key (S3)</Label>
                    <Input
                      id="rx-file-key"
                      placeholder="S3 file key"
                      value={prescriptionForm.fileKey}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, fileKey: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rx-expiry">Expiry Date</Label>
                    <Input
                      id="rx-expiry"
                      type="date"
                      value={prescriptionForm.expiryDate}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, expiryDate: e.target.value })}
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="rx-notes">Notes</Label>
                  <Textarea
                    id="rx-notes"
                    placeholder="Additional notes about the prescription..."
                    value={prescriptionForm.notes}
                    onChange={(e) => setPrescriptionForm({ ...prescriptionForm, notes: e.target.value })}
                    rows={4}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitPrescriptionMutation.isPending}
                  className="w-full"
                >
                  {submitPrescriptionMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Prescription"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
