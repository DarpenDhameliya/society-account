import mongoose, { Schema, type Model, type Types } from "mongoose";

export interface ExpenseDoc {
  _id: Types.ObjectId;
  society: Types.ObjectId;
  month: string;
  title: string;
  amount: number;
  note?: string;
  /** Set when the entry was created from a fixed monthly expense. */
  fixedExpense?: Types.ObjectId;
}

const expenseSchema = new Schema<ExpenseDoc>(
  {
  society: { type: Schema.Types.ObjectId, ref: "Society", required: true },
    month: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true },
    fixedExpense: { type: Schema.Types.ObjectId, ref: "FixedExpense" },
  },
  { timestamps: true },
);

expenseSchema.index({ society: 1, month: 1 });
// A fixed expense can be copied into a month only once.
expenseSchema.index(
  { month: 1, fixedExpense: 1 },
  {
    unique: true,
    partialFilterExpression: { fixedExpense: { $type: "objectId" } },
  },
);

export const Expense =
  (mongoose.models.Expense as Model<ExpenseDoc>) ??
  mongoose.model<ExpenseDoc>("Expense", expenseSchema);
