import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  INCOME_TYPES,
  PAYMENT_METHODS,
  type IncomeType,
  type PaymentMethod,
} from "../lib/constants.ts";

/** Money received besides maintenance, such as a flat transfer fee or parking. */
export interface IncomeDoc {
  _id: Types.ObjectId;
  society: Types.ObjectId;
  month: string;
  type: IncomeType;
  amount: number;
  /** Who paid, for example a member or the buyer of a flat. */
  paidBy?: string;
  /** The flat that paid, when the money came from one of the members. */
  user?: Types.ObjectId;
  method: PaymentMethod;
  /** Calendar date, YYYY-MM-DD. */
  paidOn: string;
  note?: string;
}

const incomeSchema = new Schema<IncomeDoc>(
  {
    society: { type: Schema.Types.ObjectId, ref: "Society", required: true },
    month: { type: String, required: true },
    type: { type: String, enum: INCOME_TYPES, required: true },
    amount: { type: Number, required: true, min: 1 },
    paidBy: { type: String, trim: true },
    user: { type: Schema.Types.ObjectId, ref: "User" },
    method: { type: String, enum: PAYMENT_METHODS, required: true },
    paidOn: { type: String, required: true },
    note: { type: String, trim: true },
  },
  { timestamps: true },
);

incomeSchema.index({ society: 1, month: 1 });

export const Income =
  (mongoose.models.Income as Model<IncomeDoc>) ??
  mongoose.model<IncomeDoc>("Income", incomeSchema);
