const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://ismailhasan:G2g97pFQswpG3a0Q@cluster0.8esebhi.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'therapist', 'admin'], default: 'user' },
  avatar: String,
  createdAt: { type: Date, default: Date.now },
  lastActive: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Journal Schema
const journalSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  mood: { type: Number, required: true, min: 1, max: 10 },
  tags: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Journal = mongoose.model('Journal', journalSchema);

// Mood Schema
const moodSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  mood: { type: Number, required: true, min: 1, max: 10 },
  notes: String,
  activities: [String],
  date: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Mood = mongoose.model('Mood', moodSchema);

// Chat Schema
const chatSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  therapistId: { type: String, required: true },
  therapistName: { type: String, required: true },
  lastMessage: String,
  lastMessageTime: Date,
  unreadCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Chat = mongoose.model('Chat', chatSchema);

// Message Schema
const messageSchema = new mongoose.Schema({
  chatId: { type: String, required: true },
  senderId: { type: String, required: true },
  senderType: { type: String, enum: ['user', 'therapist'], required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Message = mongoose.model('Message', messageSchema);

// Resource Schema
const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['article', 'video', 'exercise', 'meditation'], required: true },
  url: String,
  content: String,
  tags: [String],
  author: { type: String, required: true },
  publishedAt: { type: Date, default: Date.now },
  isPublished: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Resource = mongoose.model('Resource', resourceSchema);

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'user' } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role
    });

    await user.save();

    // Create token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
        lastActive: user.lastActive
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Update last active
    user.lastActive = new Date();
    await user.save();

    // Create token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
        lastActive: user.lastActive
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generic API endpoint for collections
app.post('/api/:collection', authenticateToken, async (req, res) => {
  try {
    const { collection } = req.params;
    const { query = {}, sort = {}, limit = 0, data } = req.body;

    let Model;
    switch (collection) {
      case 'users':
        Model = User;
        break;
      case 'journals':
        Model = Journal;
        break;
      case 'moods':
        Model = Mood;
        break;
      case 'chats':
        Model = Chat;
        break;
      case 'messages':
        Model = Message;
        break;
      case 'resources':
        Model = Resource;
        break;
      default:
        return res.status(400).json({ error: 'Invalid collection' });
    }

    // If data is provided, create a new document
    if (data) {
      const newDoc = new Model(data);
      const savedDoc = await newDoc.save();
      return res.status(201).json(savedDoc);
    }

    // Otherwise, perform a query
    const dataQuery = Model.find(query);
    
    if (Object.keys(sort).length > 0) {
      dataQuery.sort(sort);
    }
    
    if (limit > 0) {
      dataQuery.limit(limit);
    }
    
    const results = await dataQuery.lean();
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API endpoint for getting, updating, or deleting a specific document
app.route('/api/:collection/:id')
  .get(authenticateToken, async (req, res) => {
    try {
      const { collection, id } = req.params;
      
      let Model;
      switch (collection) {
        case 'users':
          Model = User;
          break;
        case 'journals':
          Model = Journal;
          break;
        case 'moods':
          Model = Mood;
          break;
        case 'chats':
          Model = Chat;
          break;
        case 'messages':
          Model = Message;
          break;
        case 'resources':
          Model = Resource;
          break;
        default:
          return res.status(400).json({ error: 'Invalid collection' });
      }
      
      const doc = await Model.findById(id).lean();
      if (!doc) {
        return res.status(404).json({ error: 'Document not found' });
      }
      
      res.json(doc);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  })
  .put(authenticateToken, async (req, res) => {
    try {
      const { collection, id } = req.params;
      const { data } = req.body;
      
      let Model;
      switch (collection) {
        case 'users':
          Model = User;
          break;
        case 'journals':
          Model = Journal;
          break;
        case 'moods':
          Model = Mood;
          break;
        case 'chats':
          Model = Chat;
          break;
        case 'messages':
          Model = Message;
          break;
        case 'resources':
          Model = Resource;
          break;
        default:
          return res.status(400).json({ error: 'Invalid collection' });
      }
      
      const updatedDoc = await Model.findByIdAndUpdate(id, data, { new: true }).lean();
      if (!updatedDoc) {
        return res.status(404).json({ error: 'Document not found' });
      }
      
      res.json(updatedDoc);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  })
  .delete(authenticateToken, async (req, res) => {
    try {
      const { collection, id } = req.params;
      
      let Model;
      switch (collection) {
        case 'users':
          Model = User;
          break;
        case 'journals':
          Model = Journal;
          break;
        case 'moods':
          Model = Mood;
          break;
        case 'chats':
          Model = Chat;
          break;
        case 'messages':
          Model = Message;
          break;
        case 'resources':
          Model = Resource;
          break;
        default:
          return res.status(400).json({ error: 'Invalid collection' });
      }
      
      const deletedDoc = await Model.findByIdAndDelete(id).lean();
      if (!deletedDoc) {
        return res.status(404).json({ error: 'Document not found' });
      }
      
      res.json({ message: 'Document deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

// API endpoint for marking messages as read
app.post('/api/messages/mark-read', authenticateToken, async (req, res) => {
  try {
    const { chatId, userId } = req.body;
    
    if (!chatId || !userId) {
      return res.status(400).json({ error: 'chatId and userId are required' });
    }
    
    await Message.updateMany(
      { chatId, senderId: { $ne: userId }, read: false },
      { read: true }
    );
    
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});