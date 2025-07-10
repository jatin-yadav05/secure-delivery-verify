import { useState, useRef } from 'react';
import { QrCode, Shield, CheckCircle2, AlertTriangle, Smartphone, Lock, Camera, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { useOrders } from '@/hooks/useOrders';
import { useToast } from '@/hooks/use-toast';
import QrScanner from 'qr-scanner';

const CustomerVerification = () => {
  const [scanStep, setScanStep] = useState<'scan' | 'verify' | 'complete'>('scan');
  const [otpCode, setOtpCode] = useState('');
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { profile } = useAuth();
  const { generateOTP, verifyOTP } = useOrders(profile?.user_id, profile?.role);
  const { toast } = useToast();

  const startScanning = async () => {
    setIsScanning(true);
    try {
      if (videoRef.current) {
        const qrScanner = new QrScanner(
          videoRef.current,
          (result) => {
            handleQRResult(result.data);
            qrScanner.stop();
            setIsScanning(false);
          },
          {
            highlightScanRegion: true,
            highlightCodeOutline: true,
          }
        );
        await qrScanner.start();
      }
    } catch (error) {
      setIsScanning(false);
      toast({
        title: 'Camera Error',
        description: 'Unable to access camera. Please try uploading an image instead.',
        variant: 'destructive',
      });
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const result = await QrScanner.scanImage(file);
        handleQRResult(result);
      } catch (error) {
        toast({
          title: 'Scan Failed',
          description: 'No QR code found in the image.',
          variant: 'destructive',
        });
      }
    }
  };

  const handleQRResult = async (qrData: string) => {
    try {
      const result = await generateOTP(qrData);
      setOrderDetails(result.orderDetails);
      setGeneratedOtp(result.otpCode);
      setScanStep('verify');
      
      toast({
        title: 'QR Code Scanned Successfully',
        description: 'Your OTP has been generated.',
      });
    } catch (error: any) {
      toast({
        title: 'Invalid QR Code',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleVerifyDelivery = async () => {
    try {
      await verifyOTP(orderDetails?.orderNumber, otpCode);
      setScanStep('complete');
      
      toast({
        title: 'Delivery Verified!',
        description: 'Your order has been successfully verified.',
      });
    } catch (error: any) {
      toast({
        title: 'Verification Failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-primary text-primary-foreground shadow-glow">
              <Shield className="h-8 w-8" />
            </div>
          </div>
          <h1 className="text-3xl font-bold">Customer Verification</h1>
          <p className="text-muted-foreground">Scan QR code and verify your delivery</p>
        </div>

        {scanStep === 'scan' && (
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Scan QR Code
              </CardTitle>
              <CardDescription>
                Scan the QR code shown by your delivery agent
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-8 border-2 border-dashed border-primary rounded-lg text-center space-y-4">
                {isScanning ? (
                  <div className="space-y-4">
                    <video
                      ref={videoRef}
                      className="w-full max-w-sm mx-auto rounded-lg"
                      style={{ aspectRatio: '1' }}
                    />
                    <Button onClick={() => setIsScanning(false)} variant="outline">
                      Cancel Scanning
                    </Button>
                  </div>
                ) : (
                  <>
                    <QrCode className="h-16 w-16 text-primary mx-auto" />
                    <div className="flex gap-3">
                      <Button onClick={startScanning} className="flex-1" variant="secure">
                        <Camera className="h-4 w-4 mr-2" />
                        Open Camera
                      </Button>
                      <Button onClick={() => fileInputRef.current?.click()} className="flex-1" variant="outline">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Image
                      </Button>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {scanStep === 'verify' && (
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle>Verify Order & Enter OTP</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {orderDetails && (
                <div className="p-4 bg-accent-light rounded-lg space-y-2">
                  <p><strong>Order:</strong> {orderDetails.orderNumber}</p>
                  <p><strong>Customer:</strong> {orderDetails.customerName}</p>
                  <p><strong>Address:</strong> {orderDetails.deliveryAddress}</p>
                </div>
              )}
              
              {generatedOtp && (
                <div className="p-4 bg-success-light rounded-lg text-center">
                  <div className="text-3xl font-bold text-success mb-2">{generatedOtp}</div>
                  <p className="text-sm text-success">Your secure OTP</p>
                </div>
              )}

              <div className="space-y-2">
                <Input
                  placeholder="Enter OTP to verify"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="text-center text-lg"
                />
                <Button onClick={handleVerifyDelivery} className="w-full" variant="success">
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Verify Delivery
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {scanStep === 'complete' && (
          <Card className="shadow-strong text-center">
            <CardContent className="p-8 space-y-4">
              <CheckCircle2 className="h-16 w-16 text-success mx-auto" />
              <h2 className="text-2xl font-bold text-success">Delivery Verified!</h2>
              <p className="text-muted-foreground">Your order has been successfully delivered</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CustomerVerification;