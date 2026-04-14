"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const documentController_1 = require("../controllers/documentController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
router.use(authMiddleware_1.authMiddleware);
router.post('/upload', documentController_1.upload.single('file'), documentController_1.uploadDocument);
router.get('/', documentController_1.getDocuments);
router.get('/:id', documentController_1.getDocument);
router.delete('/:id', documentController_1.deleteDocument);
exports.default = router;
