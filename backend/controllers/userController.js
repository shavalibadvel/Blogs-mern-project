const User = require('../models/User');
const Post = require('../models/Post');

exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const postCount = await Post.countDocuments({ author: req.user._id });
    
    res.json({ 
      ...user.toObject(), 
      postCount // Matches the test expectation
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      user.name = req.body.name || user.name;
      user.avatar = req.body.avatar || user.avatar;
      const updatedUser = await user.save();
      
      res.json({ 
        _id: updatedUser._id, 
        name: updatedUser.name, 
        email: updatedUser.email, 
        avatar: updatedUser.avatar, 
        role: updatedUser.role 
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (user) {
      const postCount = await Post.countDocuments({ author: user._id });
      res.json({ ...user.toObject(), postCount }); // Added postCount here
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user._id }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};