import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface QRRequest {
  orderId: string;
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

    const { orderId }: QRRequest = await req.json();

    // Get user from auth
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Verify user is an agent and order is assigned to them
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('agent_id', user.id)
      .single();

    if (orderError || !order) {
      throw new Error('Order not found or not assigned to you');
    }

    // Verify user is actually an agent
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile || profile.role !== 'agent') {
      throw new Error('Unauthorized: Agent access required');
    }

    // Generate secure QR data
    const qrData = {
      orderId: order.id,
      orderNumber: order.order_number,
      customerName: order.customer_name,
      items: order.items,
      timestamp: new Date().toISOString(),
      agentId: user.id,
      // Add cryptographic signature for security
      signature: await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(`${order.id}-${user.id}-${Date.now()}`)
      ).then(hash => Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join(''))
    };

    const qrDataString = JSON.stringify(qrData);

    // Store QR code in database with 5-minute expiry
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    
    const { data: qrRecord, error: qrError } = await supabaseClient
      .from('qr_codes')
      .insert({
        order_id: orderId,
        agent_id: user.id,
        qr_data: qrDataString,
        expires_at: expiresAt
      })
      .select()
      .single();

    if (qrError) {
      throw new Error('Failed to generate QR code');
    }

    // Update order status
    await supabaseClient
      .from('orders')
      .update({ status: 'qr_generated' })
      .eq('id', orderId);

    // Log event
    await supabaseClient
      .from('delivery_events')
      .insert({
        order_id: orderId,
        event_type: 'qr_generated',
        description: 'QR code generated for order verification',
        user_id: user.id,
        metadata: { qr_id: qrRecord.id }
      });

    return new Response(JSON.stringify({
      success: true,
      qrData: qrDataString,
      qrId: qrRecord.id,
      expiresAt
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in generate-qr function:', error);
    return new Response(JSON.stringify({ 
      error: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});