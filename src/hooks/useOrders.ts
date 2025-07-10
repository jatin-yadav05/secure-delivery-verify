import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  agent_id?: string | null;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  items: any;
  total_amount?: number | null;
  status: 'pending' | 'assigned' | 'in_transit' | 'qr_generated' | 'delivered' | 'verified';
  created_at: string;
  updated_at: string;
  delivered_at?: string | null;
  gps_location?: any;
}

export const useOrders = (userId?: string, userRole?: string) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!userId || !userRole) return;

    let query = supabase.from('orders').select('*');

    // Filter based on user role
    if (userRole === 'customer') {
      query = query.eq('customer_id', userId);
    } else if (userRole === 'agent') {
      query = query.eq('agent_id', userId);
    }
    // Admin sees all orders (no filter needed)

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching orders:', error);
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();

    // Set up real-time subscription
    const subscription = supabase
      .channel('orders-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'orders' }, 
        () => {
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [userId, userRole]);

  const generateQR = async (orderId: string) => {
    const { data, error } = await supabase.functions.invoke('generate-qr', {
      body: { orderId },
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  };

  const generateOTP = async (qrData: string) => {
    const { data, error } = await supabase.functions.invoke('generate-otp', {
      body: { qrData },
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  };

  const verifyOTP = async (orderId: string, otpCode: string) => {
    const { data, error } = await supabase.functions.invoke('verify-otp', {
      body: { orderId, otpCode },
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  };

  return {
    orders,
    loading,
    generateQR,
    generateOTP,
    verifyOTP,
    refetch: fetchOrders,
  };
};