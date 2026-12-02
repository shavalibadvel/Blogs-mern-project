const Post = require('../models/Post');

exports.createPost = async (req, res) => {
  try {
    const { title, content, tags, image } = req.body;
    const imageUrl = req.file ? req.file.path : image;

    let formattedTags = [];
    if (tags) {
      formattedTags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    }

    const post = await Post.create({
      title, content, image: imageUrl, tags: formattedTags, author: req.user._id
    });
    res.status(201).json(post); // Returns author as ID string, which test expects
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPosts = async (req, res) => {
  try {
    const { keyword, tags } = req.query;
    let query = {};
    if (keyword) {
      query.$or = [{ title: { $regex: keyword, $options: 'i' } }, { content: { $regex: keyword, $options: 'i' } }];
    }
    if (tags) {
      query.tags = { $in: tags.split(',').map(t => t.trim()) };
    }
    
    let posts = await Post.find(query).populate('author', 'name avatar').sort({ createdAt: -1 });
    
    if (req.user) {
      posts = posts.map(post => ({
        ...post.toObject(),
        likedByCurrentUser: post.likes.includes(req.user._id)
      }));
    }
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name avatar');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    const likedByCurrentUser = req.user ? post.likes.includes(req.user._id) : false;
    res.json({ ...post.toObject(), likedByCurrentUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updatePost = async (req, res) => {
  try {
    let post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (!post.author.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    post.title = req.body.title || post.title;
    post.content = req.body.content || post.content;
    
    if (req.body.tags) {
      post.tags = Array.isArray(req.body.tags) ? req.body.tags : req.body.tags.split(',').map(t => t.trim());
    }
    if (req.file) post.image = req.file.path;
    else if (req.body.image) post.image = req.body.image;

    const updatedPost = await post.save();
    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (!post.author.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' }); // Exact string expected
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const likeIndex = post.likes.indexOf(req.user._id);
    let message = "";

    if (likeIndex > -1) {
      post.likes.splice(likeIndex, 1);
      message = "Post unliked";
    } else {
      post.likes.push(req.user._id);
      message = "Post liked";
    }
    
    await post.save();
    
    res.json({ 
      message,
      totalLikes: post.likes.length, // Exact field expected
      likes: post.likes, 
      likedByCurrentUser: likeIndex === -1 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};