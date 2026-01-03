import { useState } from 'react';
import VideoBackground from '@/components/ui/VideoBackground';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Check } from 'lucide-react';
import { toast } from 'sonner';
import { purchaseCredits } from '@/db/api';

const packages = [
  {
    name: 'Starter Pack',
    amount: 200,
    credits: 10,
    perCredit: 20,
  },
  {
    name: 'Value Pack',
    amount: 500,
    credits: 30,
    perCredit: 16.67,
    popular: true,
  },
  {
    name: 'Premium Pack',
    amount: 1000,
    credits: 70,
    perCredit: 14.29,
  },
];

export default function CreditsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handlePurchase = async (pkg: typeof packages[0]) => {
    if (!user) return;

    setLoading(true);
    try {
      // Actually purchase credits in database
      await purchaseCredits({
        user_id: user.id,
        credits_purchased: pkg.credits,
        credits_remaining: pkg.credits,
        amount: pkg.amount,
        amount_paid: pkg.amount,
      });
      
      toast.success(`Successfully purchased ${pkg.credits} credits! They have been added to your account.`);
      navigate('/student/dashboard');
    } catch (error) {
      console.error('Failed to purchase credits:', error);
      toast.error('Failed to purchase credits. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <VideoBackground theme="payment" overlayOpacity={0.7} />
      <div className="container mx-auto py-8 px-4 relative z-10">
      <div className="container py-8 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Purchase Ride Credits</h1>
          <p className="text-muted-foreground text-lg">
            Buy credits for flexible ride bookings
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {packages.map((pkg) => (
            <Card
              key={pkg.name}
              className={pkg.popular ? 'border-2 border-accent shadow-lg' : ''}
            >
              {pkg.popular && (
                <div className="bg-accent text-accent-foreground text-center py-2 rounded-t-lg font-medium">
                  Best Value
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                <CardDescription>
                  <span className="text-4xl font-bold text-foreground">₹{pkg.amount}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center py-6 bg-muted rounded-lg">
                  <div className="text-5xl font-bold text-primary">{pkg.credits}</div>
                  <div className="text-sm text-muted-foreground mt-2">Ride Credits</div>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-primary" />
                    <span>₹{pkg.perCredit.toFixed(2)} per credit</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-primary" />
                    <span>Never expires</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-primary" />
                    <span>Use for any route</span>
                  </li>
                </ul>
                <Button
                  onClick={() => handlePurchase(pkg)}
                  disabled={loading}
                  className="w-full"
                  variant={pkg.popular ? 'default' : 'outline'}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  Purchase Credits
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-12">
          <CardHeader>
            <CardTitle>About Ride Credits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• Each ride consumes one credit regardless of distance</p>
            <p>• Credits never expire and can be used anytime</p>
            <p>• Valid for rides between home and MBU campus</p>
            <p>• Low balance alerts will notify you when credits are running low</p>
            <p>• Payment is processed securely online</p>
          </CardContent>
        </Card>
      </div>
    </div>
    </div>
  );
}
