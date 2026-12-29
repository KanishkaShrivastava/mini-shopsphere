import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      trim: true,
      default: "General",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    stock: {
      type: Number,
      min: [0, "Stock cannot be negative"],
      default: 10,
    },
  },
  {
    collection: "products",
    timestamps: true,
  }
);

ProductSchema.index({ createdAt: -1, _id: -1 });
ProductSchema.index({ category: 1, price: 1 });
ProductSchema.index({ price: 1, _id: 1 });

const Product =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);

export default Product;
