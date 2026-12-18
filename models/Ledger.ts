import mongoose, { Schema, type Model, type Types } from "mongoose";

/**
 * One document per month. It freezes the maintenance amount for that month, so
 * changing the amount in settings never rewrites older months.
 */
export interface LedgerDoc {
  society: Types.ObjectId;
  month: string;
  monthlyAmount: number;
}

const ledgerSchema = new Schema<LedgerDoc>(
  {
  society: { type: Schema.Types.ObjectId, ref: "Society", required: true },
    month: { type: String, required: true },
    monthlyAmount: { type: Number, required: true },
  },
  { timestamps: true },
);

ledgerSchema.index({ society: 1, month: 1 }, { unique: true });

export const Ledger =
  (mongoose.models.Ledger as Model<LedgerDoc>) ??
  mongoose.model<LedgerDoc>("Ledger", ledgerSchema);
