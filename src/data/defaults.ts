import { Book, CustomOptions, ReadingStatus } from '../types';

export const INITIAL_BOOKS: Book[] = [
  {
    id: 1,
    name: 'The Great Gatsby',
    image: '',
    author: 'F. Scott Fitzgerald',
    category: 'Fiction',
    publisher: 'Scribner',
    coverType: 'Hardcover',
    language: 'English',
    pages: 180,
    condition: 'Excellent',
    status: 'Completed',
    rating: 5,
    notes: ''
  },
  {
    id: 2,
    name: 'Sapiens: A Brief History',
    image: '',
    author: 'Yuval Noah Harari',
    category: 'Non-Fiction',
    publisher: 'Harvill Secker',
    coverType: 'Paperback',
    language: 'English',
    pages: 443,
    condition: 'Good',
    status: 'Reading',
    rating: 4,
    notes: ''
  },
  {
    id: 3,
    name: 'The Alchemist',
    image: '',
    author: 'Paulo Coelho',
    category: 'Fiction',
    publisher: 'HarperOne',
    coverType: 'Hardcover',
    language: 'English',
    pages: 208,
    condition: 'Like New',
    status: 'Completed',
    rating: 4,
    notes: ''
  },
  {
    id: 4,
    name: 'Atomic Habits',
    image: '',
    author: 'James Clear',
    category: 'Self-Help',
    publisher: 'Avery',
    coverType: 'Paperback',
    language: 'English',
    pages: 320,
    condition: 'Very Good',
    status: 'Completed',
    rating: 5,
    notes: ''
  },
  {
    id: 5,
    name: 'Dune',
    image: '',
    author: 'Frank Herbert',
    category: 'Sci-Fi',
    publisher: 'Chilton Books',
    coverType: 'Hardcover',
    language: 'English',
    pages: 412,
    condition: 'Excellent',
    status: 'Reading',
    rating: 5,
    notes: ''
  },
  {
    id: 6,
    name: '1984',
    image: '',
    author: 'George Orwell',
    category: 'Fiction',
    publisher: 'Secker & Warburg',
    coverType: 'Paperback',
    language: 'English',
    pages: 328,
    condition: 'Very Good',
    status: 'Completed',
    rating: 5,
    notes: ''
  },
  {
    id: 7,
    name: 'The Hobbit',
    image: '',
    author: 'J.R.R. Tolkien',
    category: 'Fantasy',
    publisher: 'George Allen',
    coverType: 'Hardcover',
    language: 'English',
    pages: 310,
    condition: 'Excellent',
    status: 'To Read',
    rating: 0,
    notes: ''
  }
];

export const DEFAULT_OPTIONS: CustomOptions = {
  categories: [
    'Fiction',
    'Non-Fiction',
    'Sci-Fi',
    'Fantasy',
    'Mystery',
    'Romance',
    'Biography',
    'History',
    'Self-Help',
    'Science',
    'Poetry',
    'Children',
    'Art',
    'Philosophy'
  ],
  conditions: ['Like New', 'Excellent', 'Very Good', 'Good', 'Fair', 'Poor'],
  covers: ['Hardcover', 'Paperback', 'Leather Bound', 'Spiral', 'Box Set', 'Digital']
};

export const LANGUAGES: string[] = [
  'English',
  'Serbian',
  'Spanish',
  'French',
  'German',
  'Italian',
  'Portuguese',
  'Russian',
  'Chinese',
  'Japanese',
  'Arabic',
  'Hindi',
  'Other'
];

export const READING_STATUSES: ReadingStatus[] = ['To Read', 'Reading', 'Completed'];
