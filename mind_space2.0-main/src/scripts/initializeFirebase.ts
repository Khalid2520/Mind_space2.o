import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

// Sample therapist data
const therapists = [
  {
    name: 'Dr. Emily Smith',
    title: 'Licensed Clinical Psychologist',
    specialties: ['Anxiety', 'Depression', 'CBT'],
    location: 'New York, NY',
    rating: 4.9,
    reviews: 127,
    rate: '$150/session',
    avatar: 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Dr. Smith specializes in cognitive behavioral therapy and has over 10 years of experience helping clients with anxiety and depression.',
    availability: ['Mon 2-6 PM', 'Wed 10 AM-4 PM', 'Fri 1-5 PM'],
    sessionTypes: ['Video', 'Chat', 'In-person'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Dr. Michael Johnson',
    title: 'Licensed Marriage & Family Therapist',
    specialties: ['Couples Therapy', 'Family Therapy', 'Communication'],
    location: 'Los Angeles, CA',
    rating: 4.8,
    reviews: 89,
    rate: '$180/session',
    avatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Specializing in relationship dynamics and family systems, Dr. Johnson helps couples and families build stronger connections.',
    availability: ['Tue 9 AM-3 PM', 'Thu 11 AM-7 PM', 'Sat 10 AM-2 PM'],
    sessionTypes: ['Video', 'In-person'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Dr. Sarah Williams',
    title: 'Licensed Clinical Social Worker',
    specialties: ['Trauma', 'PTSD', 'EMDR'],
    location: 'Chicago, IL',
    rating: 4.9,
    reviews: 156,
    rate: '$140/session',
    avatar: 'https://images.pexels.com/photos/5327655/pexels-photo-5327655.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Dr. Williams is a trauma specialist with extensive training in EMDR and somatic therapies.',
    availability: ['Mon 10 AM-6 PM', 'Wed 9 AM-5 PM', 'Fri 12-8 PM'],
    sessionTypes: ['Video', 'Chat'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Dr. James Brown',
    title: 'Licensed Professional Counselor',
    specialties: ['Substance Abuse', 'Addiction', 'Group Therapy'],
    location: 'Austin, TX',
    rating: 4.7,
    reviews: 74,
    rate: '$120/session',
    avatar: 'https://images.pexels.com/photos/5327922/pexels-photo-5327922.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Dr. Brown has dedicated his career to helping individuals overcome addiction and substance abuse.',
    availability: ['Mon 8 AM-4 PM', 'Wed 10 AM-6 PM', 'Fri 9 AM-5 PM'],
    sessionTypes: ['Video', 'In-person', 'Chat'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Dr. Lisa Garcia',
    title: 'Licensed Clinical Psychologist',
    specialties: ['Teen Therapy', 'Eating Disorders', 'Body Image'],
    location: 'Miami, FL',
    rating: 4.8,
    reviews: 92,
    rate: '$160/session',
    avatar: 'https://images.pexels.com/photos/5327657/pexels-photo-5327657.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Dr. Garcia specializes in working with adolescents and young adults, particularly around eating disorders and body image.',
    availability: ['Tue 1-7 PM', 'Thu 10 AM-4 PM', 'Sat 9 AM-3 PM'],
    sessionTypes: ['Video', 'Chat'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Sample resources data
const resources = [
  {
    title: 'Understanding Anxiety: A Complete Guide',
    description: 'Learn about the different types of anxiety disorders and evidence-based treatment approaches.',
    type: 'article',
    author: 'Dr. Sarah Wilson',
    readTime: '8 min read',
    url: 'https://example.com/anxiety-guide',
    image: 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=400',
    tags: ['anxiety', 'mental health', 'treatment'],
    category: 'Mental Health',
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: 'Mindfulness Meditation for Beginners',
    description: 'A guided introduction to mindfulness practices that can help reduce stress and improve well-being.',
    type: 'video',
    author: 'MindScape Team',
    readTime: '15 min video',
    url: 'https://example.com/mindfulness-video',
    image: 'https://images.pexels.com/photos/3822622/pexels-photo-3822622.jpeg?auto=compress&cs=tinysrgb&w=400',
    tags: ['mindfulness', 'meditation', 'stress relief'],
    category: 'Wellness',
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: 'Coping with Depression: Daily Strategies',
    description: 'Practical techniques and strategies for managing depression symptoms in everyday life.',
    type: 'article',
    author: 'Dr. Michael Chen',
    readTime: '12 min read',
    url: 'https://example.com/depression-strategies',
    image: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=400',
    tags: ['depression', 'coping strategies', 'self-care'],
    category: 'Mental Health',
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: 'Sleep Hygiene and Mental Health',
    description: 'Explore the connection between quality sleep and mental wellness, plus tips for better sleep.',
    type: 'article',
    author: 'Dr. Emily Rodriguez',
    readTime: '6 min read',
    url: 'https://example.com/sleep-hygiene',
    image: 'https://images.pexels.com/photos/3771069/pexels-photo-3771069.jpeg?auto=compress&cs=tinysrgb&w=400',
    tags: ['sleep', 'wellness', 'mental health'],
    category: 'Wellness',
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: 'Breathing Exercises for Anxiety',
    description: 'Learn simple but effective breathing techniques to manage anxiety and panic attacks.',
    type: 'audio',
    author: 'Dr. James Parker',
    readTime: '10 min audio',
    url: 'https://example.com/breathing-exercises',
    image: 'https://images.pexels.com/photos/3771788/pexels-photo-3771788.jpeg?auto=compress&cs=tinysrgb&w=400',
    tags: ['breathing', 'anxiety', 'techniques'],
    category: 'Techniques',
    isPublished: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export async function initializeFirebaseCollections() {
  try {
    console.log('Initializing Firebase collections...');

    // Create therapists collection
    console.log('Creating therapists...');
    for (const therapist of therapists) {
      await addDoc(collection(db, 'therapists'), therapist);
    }

    // Create resources collection
    console.log('Creating resources...');
    for (const resource of resources) {
      await addDoc(collection(db, 'resources'), resource);
    }

    // Create sample journal entries (you can customize these)
    console.log('Creating sample journal structure...');
    const sampleJournal = {
      userId: 'sample-user-id',
      title: 'Sample Journal Entry',
      content: 'This is a sample journal entry to establish the collection structure.',
      emotions: ['hopeful', 'calm'],
      isEncrypted: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await addDoc(collection(db, 'journals'), sampleJournal);

    // Create sample chat structure
    console.log('Creating sample chat structure...');
    const sampleChat = {
      userId: 'sample-user-id',
      therapistId: 'sample-therapist-id',
      lastMessage: 'Hello, how can I help you today?',
      lastMessageTime: new Date(),
      unreadCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    await addDoc(collection(db, 'chats'), sampleChat);

    // Create sample message structure
    const sampleMessage = {
      chatId: 'sample-chat-id',
      senderId: 'sample-therapist-id',
      senderType: 'therapist',
      message: 'Hello, how can I help you today?',
      timestamp: new Date(),
      read: false
    };
    await addDoc(collection(db, 'messages'), sampleMessage);

    console.log('Firebase collections initialized successfully!');
    console.log('Collections created:');
    console.log('- therapists (with sample data)');
    console.log('- resources (with sample data)');
    console.log('- journals (structure created)');
    console.log('- chats (structure created)');
    console.log('- messages (structure created)');

  } catch (error) {
    console.error('Error initializing Firebase collections:', error);
    throw error;
  }
}

// Uncomment the line below and run this file once to initialize your collections
initializeFirebaseCollections();