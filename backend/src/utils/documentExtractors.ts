import fs from 'fs/promises';
import path from 'path';
import JSZip from 'jszip';
import mammoth from 'mammoth';
import pdf from 'pdf-parse';

const getUploadPath = (filename: string) => path.resolve(process.cwd(), 'uploads', filename);

export const extractTextFromPDF = async (filename: string): Promise<string> => {
  const buffer = await fs.readFile(getUploadPath(filename));
  const data = await pdf(buffer);
  return (data.text || '').trim();
};

export const extractTextFromDocx = async (filename: string): Promise<string> => {
  const buffer = await fs.readFile(getUploadPath(filename));
  const result = await mammoth.extractRawText({ buffer });
  return (result.value || '').trim();
};

export const extractTextFromPpt = async (filename: string): Promise<string> => {
  const extension = path.extname(filename).toLowerCase();
  if (extension === '.ppt') {
    return 'Legacy .ppt text extraction is limited in this build. Please upload .pptx for best extraction quality.';
  }

  const buffer = await fs.readFile(getUploadPath(filename));
  const zip = await JSZip.loadAsync(buffer);

  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => {
      const aNum = Number(a.match(/slide(\d+)\.xml$/)?.[1] || 0);
      const bNum = Number(b.match(/slide(\d+)\.xml$/)?.[1] || 0);
      return aNum - bNum;
    });

  const slideTexts = await Promise.all(
    slideFiles.map(async (fileName) => {
      const file = zip.file(fileName);
      if (!file) {
        return '';
      }

      const xml = await file.async('text');
      const textParts = Array.from(xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)).map((match) =>
        decodeXml(match[1])
      );

      const slideNumber = Number(fileName.match(/slide(\d+)\.xml$/)?.[1] || 0);
      const slideBody = textParts.join(' ').replace(/\s+/g, ' ').trim();
      return slideBody ? `Slide ${slideNumber}: ${slideBody}` : '';
    })
  );

  return slideTexts.filter(Boolean).join('\n\n').trim();
};

const decodeXml = (value: string): string => {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
};
