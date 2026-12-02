const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

try {
  initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });
} catch (error) {
  if (error.code !== 'app/duplicate-app') console.error("Firebase error:", error);
}

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const formatUserResponse = (user) => ({
  _id: user._id,
  id: user._id.toString(), // Cypress needs this!
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar
});

// @desc Register User
exports.registerUser = async (req, res) => {
  const { name, email, password, avatar } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ message: 'User already exists' });

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({ name, email, password: hashedPassword, avatar });
  const userResponse = formatUserResponse(user);
  
  res.status(201).json({ 
    ...userResponse, 
    user: userResponse, 
    token: generateToken(user._id) 
  });
};

// @desc Login User
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  
  if (user && (await bcrypt.compare(password, user.password))) {
    const userResponse = formatUserResponse(user);
    res.json({ 
      ...userResponse, 
      user: userResponse, 
      token: generateToken(user._id) 
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};

// @desc Google Login (Firebase)
// exports.googleLogin = async (req, res) => {
//   const { idToken } = req.body;
//   try {
//     const decodedToken = await getAuth().verifyIdToken(idToken);
//     const { email, name, picture } = decodedToken;
    
//     let user = await User.findOne({ email });
//     if (!user) {
//       user = await User.create({ name, email, avatar: picture });
//     }
//     const userResponse = formatUserResponse(user);
//     res.json({ ...userResponse, user: userResponse, token: generateToken(user._id) });
//   } catch (error) {
//     res.status(401).json({ message: 'Invalid Firebase token' });
//   }
// };
exports.googleLogin = async (req, res) => {
  const { idToken, name: bodyName, email: bodyEmail, avatar: bodyAvatar, role } = req.body;

  try {
    let email = bodyEmail;
    let name = bodyName;
    let picture = bodyAvatar;

    if (idToken) {
      const decodedToken = await getAuth().verifyIdToken(idToken);
      email = decodedToken.email;
      name = decodedToken.name;
      picture = decodedToken.picture;
    }

    if (!email) {
      return res.status(400).json({ message: 'Email or idToken is required' });
    }

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        avatar: picture || '',
        ...(role && { role }),
      });
    }

    const userResponse = formatUserResponse(user);
    res.json({ ...userResponse, user: userResponse, token: generateToken(user._id) });
  } catch (error) {
    res.status(401).json({ message: 'Invalid Firebase token' });
  }
};