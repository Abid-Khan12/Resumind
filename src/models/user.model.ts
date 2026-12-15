import bcrypt from "bcrypt";
import { type HydratedDocument, type Model, model, Schema } from "mongoose";

interface User {
  userName: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

interface UserMethods {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export type UserModel = Model<User, object, UserMethods>;

export type UserDocument = HydratedDocument<User, UserMethods>;

const SALT_ROUNDS = 10;

const userSchema = new Schema<User, UserModel, UserMethods>(
  {
    userName: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function (this: UserDocument) {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

function comparePassword(this: UserDocument, candidatePassword: string) {
  return bcrypt.compare(candidatePassword, this.password);
}

userSchema.methods.comparePassword = comparePassword;

export default model<User, UserModel>("User", userSchema);
