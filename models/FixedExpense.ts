import mongoose, { Schema, type Model, type Types } from "mongoose";

/** Template for a cost that repeats every month, such as a worker's salary. */
export interface FixedExpenseDoc {
  _id: Types.ObjectId;
  society: Types.ObjectId;
  title: string;
  amount: number;
}

const fixedExpenseSchema = new Schema<FixedExpenseDoc>(
  {
  society: { type: Schema.Types.ObjectId, ref: "Society", required: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

export const FixedExpense =
  (mongoose.models.FixedExpense as Model<FixedExpenseDoc>) ??
  mongoose.model<FixedExpenseDoc>("FixedExpense", fixedExpenseSchema);
