import mongoose, { Schema } from 'mongoose';

const ChatSourceSchema = new Schema(
  {
    content: { type: String, required: true },
    score: { type: Number, required: true },
    documentId: { type: String, required: true },
  },
  { _id: false }
);

const ChatMessageSchema = new Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    sources: { type: [ChatSourceSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ChatSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'New Chat' },
    messages: { type: [ChatMessageSchema], default: [] },
    documentIds: [{ type: Schema.Types.ObjectId, ref: 'Document' }],
  },
  { timestamps: true }
);

export default mongoose.model('Chat', ChatSchema);