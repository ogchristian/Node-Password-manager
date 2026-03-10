import mongoose, { Schema, models } from "mongoose";

const noteSchema = new Schema(
  {
    client_id: { type: String, index: true },
    userEmail: { type: String, required: true, index: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    createdBy: { type: String },
  },
  { timestamps: true }
);

const Note = models.Note || mongoose.model("Note", noteSchema, "Notes");

export default Note;
