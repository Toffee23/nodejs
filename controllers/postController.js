const Post = require('../models/postModel.js');

exports.postBusiness = (async (req, res) => {
    try {
        if (req.user.accountType !== 'Business') {
        return res.status(400).json({ success: false, message: 'Only business users can create posts' });
        }
        const { content } = req.body;
        const images = req.files.map(file => file.location);

        const post = new Post({
        business: req.user._id,
        content,
        images,
        });
        await post.save();

        res.status(201).json({ success: true, message: 'Post created successfully.' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});