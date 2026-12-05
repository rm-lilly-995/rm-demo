export interface Order {
  id: string;
  amount: number;
  currency: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
}