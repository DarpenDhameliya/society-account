import mongoose, { Schema, type Model, type Types } from "mongoose";
import { PAYMENT_METHODS, type PaymentMethod } from "../lib/constants.ts";

/** Total money received from one flat for one month. */
export interface PaymentDoc {
  _id: Types.ObjectId;
  society: Types.ObjectId;
  user: Types.ObjectId;
  month: string;
  amount: number;
  method: PaymentMethod;
  /** Calendar date, YYYY-MM-DD. */
  paidOn: string;
}

const paymentSchema = new Schema<PaymentDoc>(
  {
  society: { type: Schema.Types.ObjectId, ref: "Society", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    month: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, enum: PAYMENT_METHODS, required: true },
    paidOn: { type: String, required: true },
  },
  { timestamps: true },
);

paymentSchema.index({ user: 1, month: 1 }, { unique: true });
paymentSchema.index({ society: 1, month: 1 });
paymentSchema.index({ society: 1, user: 1 });

export const Payment =
  (mongoose.models.Payment as Model<PaymentDoc>) ??
  mongoose.model<PaymentDoc>("Payment", paymentSchema);
