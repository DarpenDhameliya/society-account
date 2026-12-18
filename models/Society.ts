import mongoose, { Schema, type Model, type Types } from "mongoose";

/** One housing society. Everything else (members, money) belongs to one. */
export interface SocietyDoc {
  _id: Types.ObjectId;
  name: string;
  monthlyAmount: number;
  /** Money already in hand before this software was used. Can be negative. */
  openingBalance: number;
  createdAt: Date;
}

const societySchema = new Schema<SocietyDoc>(
  {
    name: { type: String, required: true, trim: true },
    monthlyAmount: { type: Number, required: true },
    openingBalance: { type: Number, required: true, default: 0 },
  },
  { timestamps: true },
);

export const Society =
  (mongoose.models.Society as Model<SocietyDoc>) ??
  mongoose.model<SocietyDoc>("Society", societySchema);
