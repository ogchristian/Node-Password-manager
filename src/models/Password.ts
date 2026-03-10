import mongoose, { Schema, models } from "mongoose";

const passwordSchema = new Schema(
  {
    client_id: { type: String, index: true },
    userEmail: { type: String, required: true, index: true },
    title: { type: String, required: true },
    url: { type: String },
    username: { type: String },
    password: { type: String, required: true },
    notes: { type: String },
  },
  { timestamps: true }
);

const Password =
  models.Password || mongoose.model("Password", passwordSchema, "Passwords");

export default Password;
