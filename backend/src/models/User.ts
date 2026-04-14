import mongoose, { Schema, Document } from 'mongoose';
import { User as UserType } from '../types';

const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String }
}, { timestamps: true });

export default mongoose.model<UserType & Document>('User', UserSchema);