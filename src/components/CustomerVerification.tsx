import { useState } from 'react';
import { Scan, Shield, Lock, CheckCircle, AlertCircle, Smartphone } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface OrderDetails {
  orderId: string;
  customerName: string;
  items: string[];
  totalAmount: string;
  deliveryAddress: string;
  agentId: string;
}

const CustomerVerification = () => {
  const [step, setStep] = useState<'scan' | 'verify' | 'otp' | 'success'>('scan');
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');

  const simulateQRScan = () => {
    // Simulate QR code scanning
    setOrderDetails({
      orderId: 'ORD-2024-001',
      customerName: 'Sarah Johnson',
      items: ['Smartphone', 'Wireless Earbuds'],
      totalAmount: '$899.99',
      deliveryAddress: '123 Oak Street, Downtown',
      agentId: 'AGT-001'
    });
    setStep('verify');
  };

  const generateOTP = () => {
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    setStep('otp');
  };

  const verifyOTP = () => {
    if (otp === generatedOtp) {
      setStep('success');
    }
  };

  const resetFlow = () => {
    setStep('scan');
    setOrderDetails(null);
    setOtp('');
    setGeneratedOtp('');
  };

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-primary text-primary-foreground shadow-glow">
              <Shield className="h-8 w-8" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-foreground">Secure Delivery Verification</h1>
          <p className="text-muted-foreground">Verify your delivery with complete security and control</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-center">
          <div className="flex items-center space-x-4">
            {['scan', 'verify', 'otp', 'success'].map((stepName, index) => (
              <div key={stepName} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200 ${
                  step === stepName 
                    ? 'bg-primary text-primary-foreground shadow-glow' 
                    : index < ['scan', 'verify', 'otp', 'success'].indexOf(step)
                      ? 'bg-success text-success-foreground'
                      : 'bg-muted text-muted-foreground'
                }`}>
                  {index + 1}
                </div>
                {index < 3 && (
                  <div className={`w-12 h-0.5 mx-2 transition-all duration-200 ${
                    index < ['scan', 'verify', 'otp', 'success'].indexOf(step)
                      ? 'bg-success'
                      : 'bg-muted'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        {step === 'scan' && (
          <Card className="shadow-medium animate-fade-in">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Scan className="h-6 w-6" />
                Scan QR Code
              </CardTitle>
              <CardDescription>
                Scan the QR code shown by your delivery agent to begin verification
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-center">
                <div className="p-8 border-2 border-dashed border-muted rounded-lg bg-muted/20">
                  <div className="w-48 h-48 flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <Smartphone className="h-16 w-16 mx-auto text-muted-foreground" />
                      <p className="text-muted-foreground">Position QR code within frame</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <Button 
                  onClick={simulateQRScan}
                  className="w-full"
                  variant="premium"
                  size="lg"
                >
                  <Scan className="h-5 w-5 mr-2" />
                  Simulate QR Scan
                </Button>
                
                <div className="p-4 bg-accent-light rounded-lg">
                  <h4 className="font-semibold text-accent mb-2 flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Security Promise
                  </h4>
                  <ul className="text-sm text-accent space-y-1">
                    <li>• Your OTP remains completely private</li>
                    <li>• Delivery agent never sees your verification code</li>
                    <li>• Order details are encrypted and verified</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 'verify' && orderDetails && (
          <Card className="shadow-medium animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-success" />
                Verify Order Details
              </CardTitle>
              <CardDescription>
                Please confirm these details match your order
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground">Order ID</span>
                  <span className="font-mono font-semibold">{orderDetails.orderId}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground">Customer</span>
                  <span className="font-semibold">{orderDetails.customerName}</span>
                </div>
                
                <div className="p-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground block mb-2">Items</span>
                  <div className="space-y-1">
                    {orderDetails.items.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Badge variant="secondary">{item}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground">Total Amount</span>
                  <span className="font-bold text-lg">{orderDetails.totalAmount}</span>
                </div>
                
                <div className="p-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground block mb-1">Delivery Address</span>
                  <span className="text-sm">{orderDetails.deliveryAddress}</span>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={resetFlow}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={generateOTP}
                  variant="success"
                  className="flex-1"
                >
                  Confirm & Generate OTP
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 'otp' && (
          <Card className="shadow-medium animate-fade-in">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Lock className="h-6 w-6" />
                Enter Your OTP
              </CardTitle>
              <CardDescription>
                Your secure verification code has been generated
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="p-6 bg-gradient-accent rounded-lg shadow-glow">
                  <p className="text-sm text-accent-foreground/80 mb-2">Your OTP</p>
                  <p className="text-3xl font-mono font-bold text-accent-foreground tracking-wider">
                    {generatedOtp}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Enter OTP to confirm delivery
                  </label>
                  <Input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="text-center text-lg font-mono tracking-wider"
                    maxLength={6}
                  />
                </div>
                
                <Button 
                  onClick={verifyOTP}
                  disabled={otp.length !== 6}
                  className="w-full"
                  variant="secure"
                  size="lg"
                >
                  <Lock className="h-5 w-5 mr-2" />
                  Verify & Complete Delivery
                </Button>
              </div>
              
              <div className="p-4 bg-accent-light rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-accent mt-0.5" />
                  <div className="text-sm text-accent">
                    <p className="font-semibold mb-1">Important:</p>
                    <p>Never share this OTP with the delivery agent. You maintain complete control over the verification process.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 'success' && (
          <Card className="shadow-strong animate-scale-in">
            <CardContent className="p-8 text-center space-y-6">
              <div className="flex justify-center">
                <div className="p-6 rounded-full bg-success text-success-foreground shadow-glow">
                  <CheckCircle className="h-12 w-12" />
                </div>
              </div>
              
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-success">Delivery Verified!</h2>
                <p className="text-muted-foreground">
                  Your order has been successfully delivered and verified
                </p>
              </div>
              
              <div className="p-4 bg-success/10 rounded-lg">
                <p className="text-sm text-success">
                  Order {orderDetails?.orderId} completed at {new Date().toLocaleTimeString()}
                </p>
              </div>
              
              <Button 
                onClick={resetFlow}
                variant="outline"
                className="w-full"
              >
                Verify Another Delivery
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CustomerVerification;