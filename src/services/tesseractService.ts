import { createWorker } from 'tesseract.js';

export const performRawOCR = async (image: string): Promise<string> => {
  const worker = await createWorker('eng');
  
  await worker.setParameters({
    tessedit_char_whitelist: '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,:$-/ ',
  });

  const ret = await worker.recognize(image);
  await worker.terminate();

  return ret.data.text;
};
