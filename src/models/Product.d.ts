import type { Model, Types } from "mongoose";

export interface IProduct {
  _id: Types.ObjectId;
  name: string;
  price: number;
  category: string;
  description: string;
  image: string;
  stock: number;
  createdAt?: Date;
  updatedAt?: Date;
}

declare const Product: Model<IProduct>;

export default Product;
