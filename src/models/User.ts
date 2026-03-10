import mongoose, { Schema, models } from 'mongoose';

const userSchema = new Schema(
  {
    // Stable ID that never changes (used for passwords/notes so data survives email change)
    client_id: { type: String, unique: true, sparse: true },
    // Mapping to the lowercase fields in your database
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, select: false }, 
    subscription_end: { type: Date },

    // Fallback fields mapping to your older PascalCase document 
    // (Included so Mongoose doesn't strip them out if you read the old doc)
    Email: { type: String },
    PasswordHash: { type: String },
    SubscriptionEnd: { type: Date },

    // NextAuth and Verification fields
    name: { type: String },
    image: { type: String },
    authProviderId: { type: String },
    isVerified: { type: Boolean, default: false },
    verifyCode: { type: String },
    verifyCodeExpiry: { type: Date },
    isAdmin: { type: Boolean, default: false },
    // Email change flow: OTP sent to new email
    pendingNewEmail: { type: String },
    emailChangeVerifyCode: { type: String },
    emailChangeVerifyCodeExpiry: { type: Date },
  },
  { timestamps: true }
);

// The 3rd argument 'Users' forces Mongoose to use your exact collection name
const User = models.User || mongoose.model('User', userSchema, 'Users');

export default User;