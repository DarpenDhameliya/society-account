import mongoose, { Schema, type Model, type Types } from "mongoose";

export type Role = "admin" | "pramukh" | "member";

export interface Bike {
  number: string;
  model?: string;
}

export interface UserDoc {
  _id: Types.ObjectId;
  name: string;
  mobile: string;
  role: Role;
  /** The society this person belongs to. The admin belongs to none. */
  society?: Types.ObjectId;
  /** Admin accounts, and a pramukh who does not own a flat, have no flat number. */
  flatNumber?: string;
  wing: string;
  bikes: Bike[];
  passwordHash: string;
  /** True while the password is still the mobile number. */
  usesDefaultPassword: boolean;
  /** Raised on every password change or removal, which signs out old sessions. */
  sessionVersion: number;
  failedLogins: number;
  lockedUntil?: Date;
  /** First month (YYYY-MM) this flat owes maintenance. */
  startMonth: string;
  active: boolean;
  /** Month (YYYY-MM) in which the member was removed. */
  leftMonth?: string;
}

const bikeSchema = new Schema<Bike>(
  {
    number: { type: String, required: true, uppercase: true, trim: true },
    model: { type: String, trim: true },
  },
  { _id: false },
);

const userSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "pramukh", "member"],
      default: "member",
    },
    society: { type: Schema.Types.ObjectId, ref: "Society" },
    flatNumber: { type: String, trim: true, uppercase: true },
    wing: { type: String, trim: true, uppercase: true, default: "" },
    bikes: { type: [bikeSchema], default: [] },
    passwordHash: { type: String, required: true },
    usesDefaultPassword: { type: Boolean, default: false },
    sessionVersion: { type: Number, default: 0 },
    failedLogins: { type: Number, default: 0 },
    lockedUntil: Date,
    startMonth: { type: String, required: true },
    active: { type: Boolean, default: true },
    leftMonth: String,
  },
  { timestamps: true },
);

// Removed members are kept for old records, so uniqueness covers active ones only.
userSchema.index(
  { mobile: 1 },
  { unique: true, partialFilterExpression: { active: true } },
);
userSchema.index(
  { society: 1, wing: 1, flatNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { active: true, flatNumber: { $type: "string" } },
  },
);

userSchema.index({ society: 1, active: 1 });

export const User =
  (mongoose.models.User as Model<UserDoc>) ??
  mongoose.model<UserDoc>("User", userSchema);
