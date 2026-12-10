import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    banner: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1600&q=80',
    },
    categories: {
      type: [String],
      default: ['Fashion', 'Electronics', 'Mobiles', 'Groceries', 'Sports-Equipment'],
    },
  },
  { timestamps: true }
);

export const Admin = mongoose.model('Admin', adminSchema, 'admin');
export default Admin;

