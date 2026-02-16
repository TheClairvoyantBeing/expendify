import { ReceiptData } from './types';

export const INITIAL_HISTORY: ReceiptData[] = [
  {
    id: '1',
    storeName: 'Whole Foods',
    date: 'Oct 24, 2023',
    time: '14:30 PM',
    items: [
      { id: '1-1', name: 'Organic Bananas', price: 0.59 },
      { id: '1-2', name: 'Milk 1 Gallon Whole', price: 3.49 },
      { id: '1-3', name: 'Avocados Med', price: 1.20, confidence: 0.8 },
      { id: '1-4', name: 'Sourdough Bread', price: 4.50 }
    ],
    subtotal: 9.78,
    tax: 0.78,
    total: 10.56,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBOkFtnI2yahXprzbAJJfOnYH2BaJ2kwOYnMqoV_gQw4wY-VWRjqtOCq-oTA3iWWqDUQb2TuQmD75ehiFBEn5IoUMLR3qPRJx_B3E6iRFtOYAcfPqfEBeg0v8RLMQPgmSoR49zzJaGHWOzur5xk93-xeaRhLzsNTE0fvKFpPMwiHPzN0CJkOuuOfZOSw0Ik6tYTUxqjLoIyidu-aarJlxk2lI3bslN9jUVenqYEZx711MYYLlK22RNPVy2HFbWXfqsqmFMV80YESPI',
    status: 'scanned'
  },
  {
    id: '2',
    storeName: 'Starbucks',
    date: 'Oct 22, 2023',
    time: '09:15 AM',
    items: [
      { id: '2-1', name: 'Caffe Latte', price: 4.75 },
      { id: '2-2', name: 'Blueberry Muffin', price: 3.75 }
    ],
    subtotal: 8.50,
    tax: 0.00,
    total: 8.50,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDRCcXyudchMPGnae1dz2SkbVrVVz-3fCoPcZxU9WuXAAXAiFWiM5i0gyq6DXQFg4tdSdqqgUo0zMGQK2f-4y-hXs9nBO8zPY6E4Jjxk3IkvPvpImFIj3Li7AoImoOKXFpD78mQPyNGIEqR5WfgqlV3uWKyIZwG13U92IO1Az9_7DHK4782W4LJTXwQZBq0mssEhLk_7LcBSl0cSsBBP9q0De2bBKWl6ceOfX0InW4zTKpQPgY6qWZSVEna5YogWBqWprafLG9BrXQ',
    status: 'scanned'
  }
];
