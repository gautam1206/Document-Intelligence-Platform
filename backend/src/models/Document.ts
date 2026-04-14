import mongoose, { Schema } from 'mongoose';

const DocumentChunkSchema = new Schema(
  {
    content: { type: String, required: true },
    metadata: {
      page: Number,
      chunkIndex: { type: Number, required: true },
      documentId: { type: String, required: true },
    },
    embedding: [{ type: Number }],
  },
  { _id: true }
);

const DocumentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    content: { type: String, default: '' },
    chunks: { type: [DocumentChunkSchema], default: [] },
    metadata: {
      size: Number,
      mimeType: String,
      pageCount: Number,
    },
    status: {
      type: String,
      enum: ['processing', 'completed', 'failed'],
      default: 'processing',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Document', DocumentSchema);