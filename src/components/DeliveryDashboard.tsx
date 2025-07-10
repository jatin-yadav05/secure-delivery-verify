import { useState } from 'react';
import { Shield, Package, QrCode, Users, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useOrders, Order } from '@/hooks/useOrders';
import { useToast } from '@/hooks/use-toast';
import QRCode from 'qrcode';

const DeliveryDashboard = () => {
  const { profile } = useAuth();
  const { orders, loading, generateQR } = useOrders(profile?.user_id, profile?.role);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const { toast } = useToast();

  const generateQRCode = async (order: Order) => {
    try {
      const result = await generateQR(order.id);
      const qrUrl = await QRCode.toDataURL(result.qrData);
      setQrDataUrl(qrUrl);
      setSelectedOrder(order);
      
      toast({
        title: 'QR Code Generated',
        description: 'Show this QR code to the customer for verification',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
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
                  <p className="text-2xl font-bold">{orders.length}</p>
                </div>
                <Package className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-soft hover:shadow-medium transition-all duration-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">In Transit</p>
                  <p className="text-2xl font-bold text-warning">
                    {orders.filter(o => o.status === 'in_transit').length}
                  </p>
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
                  <p className="text-2xl font-bold text-success">
                    {orders.filter(o => o.status === 'verified').length}
                  </p>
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
                  <p className="text-2xl font-bold text-accent">
                    {orders.length > 0 ? Math.round((orders.filter(o => o.status === 'verified').length / orders.length) * 100) : 0}%
                  </p>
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
            {loading ? (
              <div className="flex justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground">
                No orders assigned to you yet.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    {getStatusIcon(order.status)}
                    <div>
                      <h3 className="font-semibold">{order.order_number}</h3>
                      <p className="text-sm text-muted-foreground">{order.customer_name}</p>
                      <p className="text-xs text-muted-foreground">{order.delivery_address}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {Array.isArray(order.items) ? order.items.map(item => item.name || item).join(', ') : 'Items loading...'}
                      </p>
                      {order.delivered_at && (
                        <p className="text-xs text-success">
                          Delivered at {new Date(order.delivered_at).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                    {getStatusBadge(order.status)}
                    
                    {order.status === 'in_transit' && (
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
              ))
            )}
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
                  {qrDataUrl ? (
                    <img src={qrDataUrl} alt="QR Code" className="w-48 h-48" />
                  ) : (
                    <div className="w-48 h-48 bg-gradient-primary rounded-lg flex items-center justify-center text-primary-foreground text-lg font-bold shadow-glow">
                      QR CODE
                      <br />
                      {selectedOrder.order_number}
                    </div>
                  )}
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