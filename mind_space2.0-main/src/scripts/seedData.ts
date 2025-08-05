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
    isActive: true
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
    isActive: true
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
    isActive: true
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
    isActive: true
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
    isActive: true
  },
  {
    name: 'Dr. Robert Lee',
    title: 'Licensed Mental Health Counselor',
    specialties: ['Men\'s Issues', 'Anger Management', 'Career Counseling'],
    location: 'Seattle, WA',
    rating: 4.6,
    reviews: 68,
    rate: '$135/session',
    avatar: 'https://images.pexels.com/photos/5327923/pexels-photo-5327923.jpeg?auto=compress&cs=tinysrgb&w=300',
    bio: 'Dr. Lee focuses on men\'s mental health issues and provides a supportive environment for personal growth.',
    availability: ['Mon 12-8 PM', 'Wed 2-6 PM', 'Fri 10 AM-4 PM'],
    sessionTypes: ['Video', 'In-person'],
    isActive: true
  }
];

export async function seedTherapists() {
  try {
    console.log('Seeding therapists...');
    
    for (const therapist of therapists) {
      await addDoc(collection(db, 'therapists'), therapist);
    }
    
    console.log('Therapists seeded successfully!');
  } catch (error) {
    console.error('Error seeding therapists:', error);
  }
}

// Call this function once to seed your database
// seedTherapists();