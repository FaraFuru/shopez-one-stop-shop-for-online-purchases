import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    name: {
      type: String,
      required: [true, 'Recipient name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Shipping address is required'],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    mainImg: {
      type: String,
      default: '',
    },
    size: {
      type: String,
      default: 'Free Size',
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 95,
    },
    finalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required'],
      enum: ['COD', 'Credit/Debit Card', 'UPI', 'Netbanking'],
      default: 'Credit/Debit Card',
    },
    orderDate: {
      type: String,
      required: true,
    },
    deliveryDate: {
      type: String,
      default: '',
    },
    orderStatus: {
      type: String,
      enum: ['order placed', 'in-transit', 'delivered', 'cancelled'],
      default: 'order placed',
    },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema, 'orders');
export default Order;

