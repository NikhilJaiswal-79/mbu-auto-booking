import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailRequest {
  studentEmail: string;
  studentName: string;
  rideDetails: {
    pickupLocation: string;
    dropLocation: string;
    departureDate: string;
    departureTime: string;
    vehicleNumber: string;
    hostName: string;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { studentEmail, studentName, rideDetails }: EmailRequest = await req.json();

    console.log('📧 Sending confirmation email to:', studentEmail);

    // Send email using Resend
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'MBU Auto <noreply@mbu-auto.com>',
        to: [studentEmail],
        subject: '🎉 Your Ride Request Has Been Confirmed!',
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  line-height: 1.6;
                  color: #333;
                }
                .container {
                  max-width: 600px;
                  margin: 0 auto;
                  padding: 20px;
                }
                .header {
                  background: linear-gradient(135deg, #1E88E5 0%, #1565C0 100%);
                  color: white;
                  padding: 30px;
                  text-align: center;
                  border-radius: 10px 10px 0 0;
                }
                .content {
                  background: #f9f9f9;
                  padding: 30px;
                  border-radius: 0 0 10px 10px;
                }
                .ride-details {
                  background: white;
                  padding: 20px;
                  border-radius: 8px;
                  margin: 20px 0;
                  border-left: 4px solid #1E88E5;
                }
                .detail-row {
                  display: flex;
                  justify-content: space-between;
                  padding: 10px 0;
                  border-bottom: 1px solid #eee;
                }
                .detail-row:last-child {
                  border-bottom: none;
                }
                .label {
                  font-weight: bold;
                  color: #666;
                }
                .value {
                  color: #333;
                }
                .footer {
                  text-align: center;
                  margin-top: 30px;
                  color: #666;
                  font-size: 14px;
                }
                .button {
                  display: inline-block;
                  background: #FF9800;
                  color: white;
                  padding: 12px 30px;
                  text-decoration: none;
                  border-radius: 5px;
                  margin-top: 20px;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>🎉 Ride Confirmed!</h1>
                  <p>Your ride request has been accepted</p>
                </div>
                <div class="content">
                  <p>Hi ${studentName},</p>
                  <p>Great news! Your ride request has been confirmed by ${rideDetails.hostName}.</p>
                  
                  <div class="ride-details">
                    <h3 style="margin-top: 0; color: #1E88E5;">📍 Ride Details</h3>
                    <div class="detail-row">
                      <span class="label">From:</span>
                      <span class="value">${rideDetails.pickupLocation === 'home' ? '🏠 Home' : '🎓 MBU'}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">To:</span>
                      <span class="value">${rideDetails.dropLocation === 'mbu' ? '🎓 MBU' : '🏠 Home'}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Date:</span>
                      <span class="value">${rideDetails.departureDate}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Time:</span>
                      <span class="value">${rideDetails.departureTime}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Vehicle:</span>
                      <span class="value">${rideDetails.vehicleNumber}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Host:</span>
                      <span class="value">${rideDetails.hostName}</span>
                    </div>
                  </div>

                  <p><strong>⏰ Important:</strong> Please be ready at the pickup location on time.</p>
                  <p><strong>📱 Next Steps:</strong> Check the app for any updates or messages from your ride host.</p>

                  <div style="text-align: center;">
                    <a href="https://mbu-auto.com/student/rides/my-rides" class="button">View My Rides</a>
                  </div>

                  <div class="footer">
                    <p>Have a safe journey! 🚗</p>
                    <p style="font-size: 12px; color: #999;">
                      This is an automated email from MBU Auto Booking Platform.<br>
                      If you didn't request this ride, please contact support immediately.
                    </p>
                  </div>
                </div>
              </div>
            </body>
          </html>
        `,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      console.log('✅ Email sent successfully:', data);
      return new Response(
        JSON.stringify({ success: true, message: 'Email sent successfully' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    } else {
      console.error('❌ Failed to send email:', data);
      throw new Error(data.message || 'Failed to send email');
    }
  } catch (error) {
    console.error('Error in send-ride-confirmation function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
