import { useState } from 'react';
import { Shield, Truck, Scan, BarChart3, Menu, X, LogOut, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface NavigationProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

const Navigation = ({ currentView, onViewChange }: NavigationProps) => {
  const { profile, signOut } = useAuth();
  const { toast } = useToast();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Signed Out',
        description: 'You have been signed out successfully.',
      });
    }
  };
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Shield,
      description: 'System overview'
    },
    {
      id: 'agent',
      label: 'Delivery Agent',
      icon: Truck,
      description: 'QR code generation'
    },
    {
      id: 'customer',
      label: 'Customer',
      icon: Scan,
      description: 'Delivery verification'
    },
    {
      id: 'admin',
      label: 'Admin',
      icon: BarChart3,
      description: 'Analytics dashboard'
    }
  ];

  const handleNavClick = (viewId: string) => {
    onViewChange(viewId);
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="shadow-medium"
        >
          {isMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Desktop Navigation */}
      <nav className="hidden md:flex fixed top-6 left-1/2 transform -translate-x-1/2 z-40">
        <Card className="p-2 shadow-strong bg-background/95 backdrop-blur-sm">
          <div className="flex gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              
              return (
                <Button
                  key={item.id}
                  variant={isActive ? 'premium' : 'ghost'}
                  size="sm"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative group transition-all duration-200 ${
                    isActive ? 'shadow-glow' : 'hover:shadow-soft'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {item.label}
                  
                  {/* Tooltip */}
                  <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                    <div className="bg-foreground text-background text-xs px-2 py-1 rounded whitespace-nowrap">
                      {item.description}
                    </div>
                  </div>
                </Button>
              );
            })}
          </div>
        </Card>
      </nav>

      {/* Mobile Navigation Overlay */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-sm">
          <div className="flex items-center justify-center min-h-screen p-6">
            <Card className="w-full max-w-sm p-6 shadow-strong">
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-3">
                    <div className="p-3 rounded-full bg-primary text-primary-foreground shadow-glow">
                      <Shield className="h-6 w-6" />
                    </div>
                  </div>
                  <h2 className="text-xl font-bold">Secure Delivery</h2>
                  <p className="text-sm text-muted-foreground">Welcome, {profile?.full_name}</p>
                  <Button
                    onClick={handleSignOut}
                    variant="outline"
                    size="sm"
                    className="mt-2"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
                
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? 'premium' : 'outline'}
                      size="lg"
                      onClick={() => handleNavClick(item.id)}
                      className="w-full justify-start"
                    >
                      <Icon className="h-5 w-5 mr-3" />
                      <div className="text-left">
                        <div className="font-medium">{item.label}</div>
                        <div className="text-xs text-muted-foreground">{item.description}</div>
                      </div>
                    </Button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}
    </>
  );
};

export default Navigation;