import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  Package,
  FileText,
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Eye,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PharmacyDashboard() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [selectedPharmacyId, setSelectedPharmacyId] = useState<number | null>(null);

  // Get pharmacy prescriptions
  const { data: prescriptions, isLoading: prescriptionsLoading } =
    trpc.prescriptions.getPharmacyPrescriptions.useQuery(
      { pharmacyId: selectedPharmacyId || 0 },
      { enabled: !!selectedPharmacyId }
    );

  // Get pharmacy inventory
  const { data: inventory, isLoading: inventoryLoading } =
    trpc.pharmacyManagement.getInventory.useQuery(
      { pharmacyId: selectedPharmacyId || 0 },
      { enabled: !!selectedPharmacyId }
    );

  // Get pharmacy details
  const { data: pharmacyDetails } = trpc.pharmacyManagement.getPharmacyDetails.useQuery(
    { pharmacyId: selectedPharmacyId || 0 },
    { enabled: !!selectedPharmacyId }
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "received":
        return "bg-blue-100 text-blue-800";
      case "preparing":
        return "bg-purple-100 text-purple-800";
      case "ready":
        return "bg-green-100 text-green-800";
      case "dispensed":
        return "bg-emerald-100 text-emerald-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "paid":
        return "bg-emerald-100 text-emerald-800";
      case "partial":
        return "bg-blue-100 text-blue-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const pendingCount = prescriptions?.filter((p) => p.status === "pending").length || 0;
  const readyCount = prescriptions?.filter((p) => p.status === "ready").length || 0;
  const lowStockCount = inventory?.filter((i) => i.quantityInStock! <= i.reorderLevel!).length || 0;

  if (!selectedPharmacyId) {
    return (
      <div className="container py-12">
        <div className="max-w-md mx-auto text-center">
          <Card className="p-8">
            <Package className="w-16 h-16 mx-auto mb-4 text-emerald-600" />
            <h2 className="text-2xl font-bold mb-2">Select a Pharmacy</h2>
            <p className="text-muted-foreground mb-6">
              You need to select a pharmacy to view the dashboard
            </p>
            <Button onClick={() => navigate("/pharmacy-registration")} className="w-full">
              Register Pharmacy
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Pharmacy Dashboard</h1>
        <p className="text-muted-foreground">
          {pharmacyDetails?.name} - Manage prescriptions and inventory
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Prescriptions</p>
              <p className="text-3xl font-bold text-foreground">{pendingCount}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Ready for Pickup</p>
              <p className="text-3xl font-bold text-foreground">{readyCount}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Low Stock Items</p>
              <p className="text-3xl font-bold text-foreground">{lowStockCount}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Inventory</p>
              <p className="text-3xl font-bold text-foreground">{inventory?.length || 0}</p>
            </div>
            <Package className="w-8 h-8 text-blue-600" />
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="prescriptions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="prescriptions">
            <FileText className="w-4 h-4 mr-2" />
            Prescriptions
          </TabsTrigger>
          <TabsTrigger value="inventory">
            <Package className="w-4 h-4 mr-2" />
            Inventory
          </TabsTrigger>
          <TabsTrigger value="staff">
            <Users className="w-4 h-4 mr-2" />
            Staff
          </TabsTrigger>
        </TabsList>

        {/* Prescriptions Tab */}
        <TabsContent value="prescriptions" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Incoming Prescriptions</h3>
            <Button size="sm" onClick={() => navigate("/prescriptions/new")}>
              <Plus className="w-4 h-4 mr-2" />
              New Prescription
            </Button>
          </div>

          {prescriptionsLoading ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Loading prescriptions...</p>
            </Card>
          ) : prescriptions && prescriptions.length > 0 ? (
            <div className="space-y-3">
              {prescriptions.map((prescription) => (
                <Card key={prescription.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={getStatusColor(prescription.status)}>
                          {prescription.status}
                        </Badge>
                        <Badge className={getPaymentStatusColor(prescription.paymentStatus)}>
                          {prescription.paymentStatus}
                        </Badge>
                      </div>
                      <p className="font-semibold text-foreground">
                        Prescription #{prescription.id}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Patient #{prescription.patientId} • {prescription.fulfillmentMethod}
                      </p>
                      {prescription.totalCost && (
                        <p className="text-sm font-medium text-emerald-600 mt-1">
                          Ksh {prescription.totalCost}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/prescriptions/${prescription.id}`)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No prescriptions yet</p>
            </Card>
          )}
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Medication Inventory</h3>
            <Button size="sm" onClick={() => navigate("/inventory/add")}>
              <Plus className="w-4 h-4 mr-2" />
              Add Medication
            </Button>
          </div>

          {inventoryLoading ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">Loading inventory...</p>
            </Card>
          ) : inventory && inventory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold">Medication</th>
                    <th className="text-left py-3 px-4 font-semibold">Strength</th>
                    <th className="text-right py-3 px-4 font-semibold">In Stock</th>
                    <th className="text-right py-3 px-4 font-semibold">Price</th>
                    <th className="text-center py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/50">
                      <td className="py-3 px-4">
                        <p className="font-medium">{item.medicationName}</p>
                        <p className="text-xs text-muted-foreground">{item.manufacturer}</p>
                      </td>
                      <td className="py-3 px-4">{item.strength}</td>
                      <td className="py-3 px-4 text-right">
                        <span
                          className={
                            item.quantityInStock! <= item.reorderLevel!
                              ? "text-red-600 font-semibold"
                              : "text-foreground"
                          }
                        >
                          {item.quantityInStock}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">Ksh {item.sellingPrice}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge
                          className={
                            item.isAvailable
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }
                        >
                          {item.isAvailable ? "Available" : "Out of Stock"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Card className="p-8 text-center">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No inventory items yet</p>
            </Card>
          )}
        </TabsContent>

        {/* Staff Tab */}
        <TabsContent value="staff" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Pharmacy Staff</h3>
            <Button size="sm" onClick={() => navigate("/staff/add")}>
              <Plus className="w-4 h-4 mr-2" />
              Add Staff
            </Button>
          </div>

          {pharmacyDetails?.staff && pharmacyDetails.staff.length > 0 ? (
            <div className="space-y-3">
              {pharmacyDetails.staff.map((staff) => (
                <Card key={staff.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge className="mb-2 capitalize">{staff.role}</Badge>
                      <p className="font-semibold text-foreground">Staff Member #{staff.userId}</p>
                      {staff.licenseNumber && (
                        <p className="text-sm text-muted-foreground">
                          License: {staff.licenseNumber}
                        </p>
                      )}
                    </div>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No staff members added yet</p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
