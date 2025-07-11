import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OTPRequest {
  qrData: string;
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

    const { qrData }: OTPRequest = await req.json();

    // Parse QR data
    let orderData;
    try {
      orderData = JSON.parse(qrData);
    } catch (parseError) {
      throw new Error('Invalid QR code format - not valid JSON');
    }
    
    const { orderId, orderNumber } = orderData;
    
    if (!orderId || !orderNumber) {
      throw new Error('Invalid QR code - missing required order information');
    }

    // Get user from auth
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Verify QR code exists and is valid
    const { data: qrRecord, error: qrError } = await supabaseClient
      .from('qr_codes')
      .select('*')
      .eq('order_id', orderId)
      .eq('is_used', false)
      .gte('expires_at', new Date().toISOString())
      .single();

    if (qrError || !qrRecord) {
      throw new Error('Invalid or expired QR code');
    }

    // Verify user is the customer for this order
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('customer_id', user.id)
      .single();

    if (orderError || !order) {
      throw new Error('Order not found or not authorized');
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP with 10-minute expiry
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const { data: otpRecord, error: otpInsertError } = await supabaseClient
      .from('otp_verifications')
      .insert({
        order_id: orderId,
        customer_id: user.id,
        otp_code: otpCode,
        expires_at: expiresAt
      })
      .select()
      .single();

    if (otpInsertError) {
      throw new Error('Failed to generate OTP');
    }

    // Log event
    await supabaseClient
      .from('delivery_events')
      .insert({
        order_id: orderId,
        event_type: 'otp_generated',
        description: 'Customer generated OTP for delivery verification',
        user_id: user.id,
        metadata: { otp_id: otpRecord.id }
      });

    return new Response(JSON.stringify({
      success: true,
      otpCode,
      expiresAt,
      orderDetails: {
        orderId: order.id,
        orderNumber: order.order_number,
        customerName: order.customer_name,
        items: order.items,
        deliveryAddress: order.delivery_address
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in generate-otp function:', error);
    return new Response(JSON.stringify({ 
      error: error.message 
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});