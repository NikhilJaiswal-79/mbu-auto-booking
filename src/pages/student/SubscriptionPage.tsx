import { useState } from 'react';
import VideoBackground from '@/components/ui/VideoBackground';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { createSubscription } from '@/db/api';

const plans = [
  {
    name: '1 Month Plan',
    price: 999,
    duration: 1,
    features: ['Unlimited rides', 'Home to MBU only', 'Valid for 30 days', 'Priority booking'],
  },
  {
    name: '3 Month Plan',
    price: 2499,
    duration: 3,
    features: ['Unlimited rides', 'Home to MBU only', 'Valid for 90 days', 'Priority booking', 'Save ₹500'],
    popular: true,
  },
  {
    name: '6 Month Plan',
    price: 4499,
    duration: 6,
    features: ['Unlimited rides', 'Home to MBU only', 'Valid for 180 days', 'Priority booking', 'Save ₹1500'],
  },
];

export default function SubscriptionPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handlePurchase = async (plan: typeof plans[0]) => {
    if (!user) return;

    setLoading(true);
    try {
      // Calculate start and end dates
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + plan.duration);
      
      // Actually create subscription in database
      await createSubscription({
        user_id: user.id,
        plan_type: `${plan.duration}_month`,
        plan_name: plan.name,
        price: plan.price,
        duration_months: plan.duration,
        home_address_id: null,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        amount_paid: plan.price,
        status: 'active',
        is_active: true,
      });
      
      toast.success(`Successfully purchased ${plan.name}! Your subscription is now active.`);
      navigate('/student/dashboard');
    } catch (error) {
      console.error('Failed to purchase subscription:', error);
      toast.error('Failed to purchase subscription. Please try again.');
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
          <h1 className="text-4xl font-bold mb-4">Choose Your Subscription Plan</h1>
          <p className="text-muted-foreground text-lg">
            Unlimited rides between your home and MBU campus
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.popular ? 'border-2 border-primary shadow-lg' : ''}
            >
              {plan.popular && (
                <div className="bg-primary text-primary-foreground text-center py-2 rounded-t-lg font-medium">
                  Most Popular
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>
                  <span className="text-4xl font-bold text-foreground">₹{plan.price}</span>
                  <span className="text-muted-foreground">/{plan.duration} month{plan.duration > 1 ? 's' : ''}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <Check className="h-5 w-5 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handlePurchase(plan)}
                  disabled={loading}
                  className="w-full"
                  variant={plan.popular ? 'default' : 'outline'}
                >
                  Purchase Plan
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-12">
          <CardHeader>
            <CardTitle>Important Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• Subscription plans are valid only for rides between your saved home address and MBU campus</p>
            <p>• Plans cannot be paused or transferred</p>
            <p>• Unlimited rides during the validity period</p>
            <p>• Payment is processed securely online</p>
          </CardContent>
        </Card>
      </div>
    </div>
    </div>
  );
}
