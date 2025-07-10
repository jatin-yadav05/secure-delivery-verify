import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OTPRequest {
  orderId: string;
  otpCode: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { orderId, otpCode }: OTPRequest = await req.json();

    // Get user from auth
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Find the OTP record
    const { data: otpRecord, error: otpError } = await supabaseClient
      .from('otp_verifications')
      .select('*')
      .eq('order_id', orderId)
      .eq('customer_id', user.id)
      .eq('otp_code', otpCode)
      .eq('is_verified', false)
      .gte('expires_at', new Date().toISOString())
      .single();

    if (otpError || !otpRecord) {
      // Increment attempts if record exists
      await supabaseClient
        .from('otp_verifications')
        .update({ attempts: otpRecord?.attempts + 1 || 1 })
        .eq('order_id', orderId)
        .eq('customer_id', user.id);

      throw new Error('Invalid or expired OTP');
    }

    // Check if too many attempts
    if (otpRecord.attempts >= 3) {
      throw new Error('Too many failed attempts. Please generate a new OTP.');
    }

    // Mark OTP as verified
    await supabaseClient
      .from('otp_verifications')
      .update({ 
        is_verified: true, 
        verified_at: new Date().toISOString() 
      })
      .eq('id', otpRecord.id);

    // Update order status to delivered
    const { error: orderError } = await supabaseClient
      .from('orders')
      .update({ 
        status: 'verified',
        delivered_at: new Date().toISOString()
      })
      .eq('id', orderId);

    if (orderError) {
      throw new Error('Failed to update order status');
    }

    // Mark QR code as used
    await supabaseClient
      .from('qr_codes')
      .update({ is_used: true })
      .eq('order_id', orderId);

    // Log delivery event
    await supabaseClient
      .from('delivery_events')
      .insert({
        order_id: orderId,
        event_type: 'delivery_verified',
        description: 'Order delivery verified by customer',
        user_id: user.id,
        metadata: { otp_id: otpRecord.id }
      });

    return new Response(JSON.stringify({
      success: true,
      message: 'Order delivery verified successfully'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in verify-otp function:', error);
    return new Response(JSON.stringify({ 
      error: error.message 
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});