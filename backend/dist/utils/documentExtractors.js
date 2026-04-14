"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractTextFromPpt = exports.extractTextFromDocx = exports.extractTextFromPDF = void 0;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const jszip_1 = __importDefault(require("jszip"));
const mammoth_1 = __importDefault(require("mammoth"));
const pdf_parse_1 = __importDefault(require("pdf-parse"));
const getUploadPath = (filename) => path_1.default.resolve(process.cwd(), 'uploads', filename);
const extractTextFromPDF = async (filename) => {
    const buffer = await promises_1.default.readFile(getUploadPath(filename));
    const data = await (0, pdf_parse_1.default)(buffer);
    return (data.text || '').trim();
};
exports.extractTextFromPDF = extractTextFromPDF;
const extractTextFromDocx = async (filename) => {
    const buffer = await promises_1.default.readFile(getUploadPath(filename));
    const result = await mammoth_1.default.extractRawText({ buffer });
    return (result.value || '').trim();
};
exports.extractTextFromDocx = extractTextFromDocx;
const extractTextFromPpt = async (filename) => {
    const extension = path_1.default.extname(filename).toLowerCase();
    if (extension === '.ppt') {
        return 'Legacy .ppt text extraction is limited in this build. Please upload .pptx for best extraction quality.';
    }
    const buffer = await promises_1.default.readFile(getUploadPath(filename));
    const zip = await jszip_1.default.loadAsync(buffer);
    const slideFiles = Object.keys(zip.files)
        .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
        .sort((a, b) => {
        const aNum = Number(a.match(/slide(\d+)\.xml$/)?.[1] || 0);
        const bNum = Number(b.match(/slide(\d+)\.xml$/)?.[1] || 0);
        return aNum - bNum;
    });
    const slideTexts = await Promise.all(slideFiles.map(async (fileName) => {
        const file = zip.file(fileName);
        if (!file) {
            return '';
        }
        const xml = await file.async('text');
        const textParts = Array.from(xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)).map((match) => decodeXml(match[1]));
        const slideNumber = Number(fileName.match(/slide(\d+)\.xml$/)?.[1] || 0);
        const slideBody = textParts.join(' ').replace(/\s+/g, ' ').trim();
        return slideBody ? `Slide ${slideNumber}: ${slideBody}` : '';
    }));
    return slideTexts.filter(Boolean).join('\n\n').trim();
};
exports.extractTextFromPpt = extractTextFromPpt;
const decodeXml = (value) => {
    return value
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
};
