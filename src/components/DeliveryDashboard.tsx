import { useState } from 'react';
import { Shield, Package, QrCode, Users, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Order {
  id: string;
  customerName: string;
  address: string;
  items: string[];
  status: 'pending' | 'in-transit' | 'delivered' | 'verified';
  qrGenerated: boolean;
  deliveryTime?: string;
}

const DeliveryDashboard = () => {
  const [orders] = useState<Order[]>([
    {
      id: 'ORD-2024-001',
      customerName: 'Sarah Johnson',
      address: '123 Oak Street, Downtown',
      items: ['Smartphone', 'Wireless Earbuds'],
      status: 'in-transit',
      qrGenerated: false
    },
    {
      id: 'ORD-2024-002',
      customerName: 'Mike Chen',
      address: '456 Pine Avenue, Eastside',
      items: ['Laptop', 'Mouse'],
      status: 'pending',
      qrGenerated: false
    },
    {
      id: 'ORD-2024-003',
      customerName: 'Emma Davis',
      address: '789 Maple Drive, Westend',
      items: ['Tablet', 'Case'],
      status: 'verified',
      qrGenerated: true,
      deliveryTime: '2:30 PM'
    }
  ]);

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const generateQRCode = (order: Order) => {
    setSelectedOrder(order);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'in-transit':
        return <Clock className="h-4 w-4 text-warning" />;
      case 'pending':
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
      default:
        return <Package className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      verified: 'bg-success text-success-foreground',
      'in-transit': 'bg-warning text-warning-foreground',
      pending: 'bg-muted text-muted-foreground',
      delivered: 'bg-primary text-primary-foreground'
    };
    
    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {status.replace('-', ' ').toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary text-primary-foreground shadow-glow">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Secure Delivery Agent</h1>
              <p className="text-muted-foreground">Manage deliveries with QR verification</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Agent ID</p>
              <p className="font-semibold">AGT-001</p>
            </div>
            <div className="p-2 rounded-lg bg-accent-light">
              <Users className="h-5 w-5 text-accent" />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="shadow-soft hover:shadow-medium transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">12</p>
                </div>
                <Package className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-soft hover:shadow-medium transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-warning">3</p>
                </div>
                <Clock className="h-8 w-8 text-warning" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-soft hover:shadow-medium transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Verified</p>
                  <p className="text-2xl font-bold text-success">8</p>
                </div>
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-soft hover:shadow-medium transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                  <p className="text-2xl font-bold text-accent">96%</p>
                </div>
                <Shield className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders List */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Delivery Queue
            </CardTitle>
            <CardDescription>
              Generate secure QR codes for customer verification
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-all duration-200"
              >
                <div className="flex items-center gap-4">
                  {getStatusIcon(order.status)}
                  <div>
                    <h3 className="font-semibold">{order.id}</h3>
                    <p className="text-sm text-muted-foreground">{order.customerName}</p>
                    <p className="text-xs text-muted-foreground">{order.address}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">{order.items.join(', ')}</p>
                    {order.deliveryTime && (
                      <p className="text-xs text-success">Delivered at {order.deliveryTime}</p>
                    )}
                  </div>
                  {getStatusBadge(order.status)}
                  
                  {order.status === 'in-transit' && !order.qrGenerated && (
                    <Button 
                      variant="secure" 
                      size="sm"
                      onClick={() => generateQRCode(order)}
                      className="ml-2"
                    >
                      <QrCode className="h-4 w-4 mr-2" />
                      Generate QR
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* QR Code Modal */}
        {selectedOrder && (
          <Card className="shadow-strong animate-scale-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Secure QR Code - {selectedOrder.id}
              </CardTitle>
              <CardDescription>
                Show this QR code to the customer for verification
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-center">
                <div className="p-8 bg-background border-2 border-dashed border-primary rounded-lg">
                  <div className="w-48 h-48 bg-gradient-primary rounded-lg flex items-center justify-center text-primary-foreground text-lg font-bold shadow-glow">
                    QR CODE
                    <br />
                    {selectedOrder.id}
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-accent-light rounded-lg">
                <h4 className="font-semibold text-accent mb-2">Security Features:</h4>
                <ul className="text-sm text-accent space-y-1">
                  <li>• Order-specific encryption</li>
                  <li>• Time-limited validity (5 minutes)</li>
                  <li>• GPS location verification</li>
                  <li>• Customer-controlled OTP generation</li>
                </ul>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1"
                >
                  Close
                </Button>
                <Button 
                  variant="success"
                  className="flex-1"
                  onClick={() => setSelectedOrder(null)}
                >
                  Delivery Completed
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;