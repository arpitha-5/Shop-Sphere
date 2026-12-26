import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    items: [
      {
        productId: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        selectedColor: { type: String, default: 'Default' },
        selectedSize: { type: String, default: 'One Size' },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Cart', cartSchema);
