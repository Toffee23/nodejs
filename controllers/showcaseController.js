const {User} = require('../models/userModel.js');
const { getIo } = require('../utils/socketIO');
const catchAsync = require('../utils/catchAsync');
const mongoose = require('mongoose');

exports.getSingleShowcase = catchAsync(async (req, res) => {
  const { postId } = req.params;

  if (!postId || !mongoose.Types.ObjectId.isValid(postId)) {
    return res.status(400).json({ success: false, message: 'Invalid post ID' });
  }

  // Find the user containing the post with matching postId
  const user = await User.findOne(
    { 'posts._id': postId },
    {
      _id: 1,
      username: 1,
      userProfilePicture: 1,
      profilePicture: 1,
      businessName: 1,
      accountType: 1,
      'posts.$': 1  // Returns only the matching post
    }
  ).lean();

  if (!user || !user.posts || user.posts.length === 0) {
    return res.status(404).json({ success: false, message: 'Showcase post not found' });
  }

  const post = user.posts[0];

  // Enrich comments with commenter info
  let enrichedComments = [];
  if (post.comments && post.comments.length > 0) {
    const commentUserIds = post.comments.map(c => c.userId).filter(Boolean);
    const commenters = await User.find(
      { _id: { $in: commentUserIds } },
      { _id: 1, username: 1, userProfilePicture: 1 }
    ).lean();

    const commenterMap = {};
    commenters.forEach(c => {
      commenterMap[c._id.toString()] = c;
    });

    enrichedComments = post.comments.map(c => ({
      _id: c._id?.toString(),
      text: c.text || '',
      userId: c.userId?.toString(),
      username: commenterMap[c.userId?.toString()]?.username || 'Unknown',
      userProfilePicture: commenterMap[c.userId?.toString()]?.userProfilePicture || null,
      rating: c.rating || null,
      createdAt: c.createdAt
    }));
  }

  const showcase = {
    postId: post._id?.toString(),
    userId: user._id?.toString(),
    username: user.username,
    userProfilePicture: user.userProfilePicture || user.profilePicture || null,
    businessName: user.businessName || user.username,
    accountType: user.accountType,
    images: post.images || [],
    caption: post.caption || '',
    likes: post.likes ? post.likes.map(id => id.toString()) : [],
    likesCount: post.likes ? post.likes.length : 0,
    comments: enrichedComments,
    commentCount: enrichedComments.length,
    savedBy: post.savedBy ? post.savedBy.map(id => id.toString()) : [],
    savedCount: post.savedBy ? post.savedBy.length : 0,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt
  };

  res.status(200).json({
    success: true,
    showcase
  });
});


// exports.getBusinessShowcase = async (req, res) => {
//   try {
//     const posts = await User.aggregate([
//       { $match: { accountType: 'Business', 'posts.0': { $exists: true } } },
//       { $unwind: '$posts' },
//       { $match: { 'posts.images.0': { $exists: true } } },
//       {
//         $project: {
//           _id: 0,
//           businessName: { $ifNull: ['$businessName', '$username'] },
//           businessId: { $toString: '$_id' },
//           profilePicture: { $ifNull: ['$userProfilePicture', ''] },
//           postId: { $toString: '$posts._id' },
//           images: '$posts.images',
//           caption: { $ifNull: ['$posts.caption', ''] },
//           likesCount: { $size: { $ifNull: ['$posts.likes', []] } },
//           createdAt: '$posts.createdAt',
//           saved: { $size: { $ifNull: ['$posts.savedBy', []] } },
//           reviews: {
//             $map: {
//               input: { $ifNull: ['$posts.comments', []] },
//               as: 'c',
//               in: {
//                 reviewId: { $toString: '$$c._id' },
//                 text: { $ifNull: ['$$c.text', ''] },
//                 createdAt: '$$c.createdAt',
//                 reviewerId: { $toString: '$$c.userId' },
//                 // Use the denormalized keys we just saved in the controller
//                 reviewerName: { $ifNull: ['$$c.username', 'Unknown User'] },
//                 reviewerProfilePicture: { $ifNull: ['$$c.userProfilePicture', null] }
//               }
//             }
//           }
//         }
//       },
//       // { $sort: { createdAt: -1 } },
//     ]);

//     res.json({ success: true, count: posts.length, showcase: posts });
//   } catch (err) {
//     res.status(500).json({ success: false, message: err.message });
//   }
// };



// exports.getPersonalShowcase = async (req, res) => {
//   try {
//     if (!req.user) {
//       return res.status(401).json({ success: false, message: 'Authentication required' });
//     }

//     const currentUserId = req.user._id;

//     const posts = await User.aggregate([
//       // 1. Only personal accounts
//       { $match: { accountType: 'Personal' } },

//       // 2. Explode posts
//       { $unwind: '$posts' },

//       // 3. Only posts that have at least one image
//       { $match: { 'posts.images.0': { $exists: true } } },

//       // 4. Random sample of 100 posts (not users)
//       { $sample: { size: 100 } },

//       // 5. Bring in commenter info for each comment (optional but usual in feeds)
//       {
//         $lookup: {
//           from: 'users',
//           localField: 'posts.comments.userId',
//           foreignField: '_id',
//           as: 'commenters'
//         }
//       },

//       // 6. Enrich each comment with username & profile picture
//       {
//         $addFields: {
//           'posts.comments': {
//             $map: {
//               input: '$posts.comments',
//               as: 'comment',
//               in: {
//                 _id: '$$comment._id',
//                 text: '$$comment.text',
//                 userId: '$$comment.userId',
//                 createdAt: '$$comment.createdAt',
//                 username: {
//                   $let: {
//                     vars: {
//                       commenter: {
//                         $arrayElemAt: [
//                           {
//                             $filter: {
//                               input: '$commenters',
//                               cond: { $eq: ['$$this._id', '$$comment.userId'] }
//                             }
//                           },
//                           0
//                         ]
//                       }
//                     },
//                     in: '$$commenter.username'
//                   }
//                 },
//                 profilePicture: {
//                   $let: {
//                     vars: {
//                       commenter: {
//                         $arrayElemAt: [
//                           {
//                             $filter: {
//                               input: '$commenters',
//                               cond: { $eq: ['$$this._id', '$$comment.userId'] }
//                             }
//                           },
//                           0
//                         ]
//                       }
//                     },
//                     in: '$$commenter.userProfilePicture'
//                   }
//                 }
//               }
//             }
//           }
//         }
//       },

//       // 7. Final projection
//       {
//         $project: {
//           _id: 0,
//           userId: { $toString: '$_id' },
//           username: 1,
//           profilePicture: '$userProfilePicture',

//           // Post data
//           postId: '$posts._id',
//           images: { $slice: ['$posts.images', 3] },
//           caption: { $ifNull: ['$posts.caption', ''] },
//           likes: { $map: { input: { $ifNull: ['$posts.likes', []] }, as: 'id', in: { $toString: '$$id' } } },
//           likesCount: { $size: { $ifNull: ['$posts.likes', []] } },
//           commentCount: { $size: { $ifNull: ['$posts.comments', []] } },
//           // Only send the latest 3 comments (change limit as needed)
//           comments: { $slice: [{ $ifNull: ['$posts.comments', []] }, -3] },
//           saved: { $size: { $ifNull: ['$posts.savedBy', []] } },
//           savedBy: { $map: { input: { $ifNull: ['$posts.savedBy', []] }, as: 'id', in: { $toString: '$$id' } } },
//           createdAt: '$posts.createdAt'
//         }
//       },

//       // 8. Final random 30 for the showcase
//       { $sample: { size: 30 } }
//     ]);

//     if (posts.length === 0) {
//       return res.status(404).json({ success: false, message: 'No personal posts found' });
//     }

//     res.json({
//       success: true,
//       count: posts.length,
//       showcase: posts
//     });
//   } catch (err) {
//     console.error('getPersonalShowcase error →', err);
//     res.status(500).json({ success: false, message: 'Server error', error: err.message });
//   }
// };

exports.getPersonalShowcase = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const currentUserId = req.user._id;

    const posts = await User.aggregate([
      // 1. Only personal accounts with posts
      { $match: { accountType: 'Personal', 'posts.0': { $exists: true } } },

      // 2. Explode posts array
      { $unwind: '$posts' },

      // 3. Only posts with at least one image
      { $match: { 'posts.images.0': { $exists: true } } },

      // 4. Lookup commenter (reviewer) details
      {
        $lookup: {
          from: 'users',
          localField: 'posts.comments.userId',
          foreignField: '_id',
          as: 'commenters'
        }
      },

      // 5. Lookup follower details for the post owner
      {
        $lookup: {
          from: 'users',
          localField: 'followers',
          foreignField: '_id',
          as: 'followerDetails'
        }
      },

      // 6. Sort by newest post first
      { $sort: { 'posts.createdAt': -1 } },

      // 7. Limit to a reasonable number before final sampling/projection (improves performance)
      { $limit: 200 }, // Adjust based on your data volume

      // 8. Final projection
      {
        $project: {
          _id: 0,
          userId: { $toString: '$_id' },
          username: '$username',
          userProfilePicture: { $ifNull: ['$userProfilePicture', ''] },

          // Follower info
          followersCount: { $size: { $ifNull: ['$followers', []] } },
          followers: {
            $map: {
              input: '$followerDetails',
              as: 'f',
              in: {
                userId: { $toString: '$$f._id' },
                username: '$$f.username',
                userProfilePicture: { $ifNull: ['$$f.userProfilePicture', ''] }
              }
            }
          },

          // Post data
          postId: { $toString: '$posts._id' },
          images: { $slice: ['$posts.images', 3] }, // First 3 images
          caption: { $ifNull: ['$posts.caption', ''] },
          createdAt: '$posts.createdAt',

          // Likes
          likes: {
            $map: {
              input: { $ifNull: ['$posts.likes', []] },
              as: 'id',
              in: { $toString: '$$id' }
            }
          },
          likesCount: { $size: { $ifNull: ['$posts.likes', []] } },

          // Comments (latest 3)
          commentCount: { $size: { $ifNull: ['$posts.comments', []] } },
          comments: {
            $slice: [
              {
                $map: {
                  input: { $ifNull: ['$posts.comments', []] },
                  as: 'c',
                  in: {
                    _id: '$$c._id',
                    text: '$$c.text',
                    createdAt: '$$c.createdAt',
                    userId: { $toString: '$$c.userId' },
                    username: {
                      $let: {
                        vars: {
                          commenter: {
                            $arrayElemAt: [
                              {
                                $filter: {
                                  input: '$commenters',
                                  cond: { $eq: ['$$this._id', '$$c.userId'] }
                                }
                              },
                              0
                            ]
                          }
                        },
                        in: { $ifNull: ['$$commenter.username', 'Unknown User'] }
                      }
                    },
                    userProfilePicture: {
                      $let: {
                        vars: {
                          commenter: {
                            $arrayElemAt: [
                              {
                                $filter: {
                                  input: '$commenters',
                                  cond: { $eq: ['$$this._id', '$$c.userId'] }
                                }
                              },
                              0
                            ]
                          }
                        },
                        in: { $ifNull: ['$$commenter.userProfilePicture', ''] }
                      }
                    }
                  }
                }
              },
              -3 // Last 3 comments (most recent)
            ]
          },

          // Saved info
          savedCount: { $size: { $ifNull: ['$posts.savedBy', []] } },
          savedBy: {
            $map: {
              input: { $ifNull: ['$posts.savedBy', []] },
              as: 'id',
              in: { $toString: '$$id' }
            }
          },
          isSavedByMe: { $in: [currentUserId, { $ifNull: ['$posts.savedBy', []] }] },

          // Following status
          isFollowing: { $in: [currentUserId, { $ifNull: ['$followers', []] }] }
        }
      },

      // 9. Final limit to 30 posts for the showcase
      // { $limit: 30 }
    ]);

    if (posts.length === 0) {
      return res.status(404).json({ success: false, message: 'No personal posts found' });
    }

    res.json({
      success: true,
      count: posts.length,
      showcase: posts
    });
  } catch (err) {
    console.error('getPersonalShowcase error →', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

exports.getBusinessShowcase = async (req, res) => {
  try {
    const currentUserId = req.user?._id; // Optional auth – works for guests too
    const posts = await User.aggregate([
      // 1. Match business accounts with at least one post
      { $match: { accountType: 'Business', 'posts.0': { $exists: true } } },
      // 2. Unwind posts
      { $unwind: '$posts' },
      // 3. Only posts with images
      { $match: { 'posts.images.0': { $exists: true } } },
      // 4. Lookup follower details (this was missing!)
      {
        $lookup: {
          from: 'users',
          localField: 'followers',
          foreignField: '_id',
          as: 'followerDetails'
        }
      },
      // 5. Lookup reviewer (commenter) details
      {
        $lookup: {
          from: 'users',
          localField: 'posts.comments.userId',
          foreignField: '_id',
          as: 'reviewerDetails'
        }
      },
      // 6. Sort by newest post first
      { $sort: { 'posts.createdAt': -1 } },
      // 7. Final projection
      {
        $project: {
          _id: 0,
          businessName: { $ifNull: ['$businessName', '$username'] },
          businessId: { $toString: '$_id' },
          profilePicture: { $ifNull: ['$userProfilePicture', ''] },
          // Followers – now correctly populated
          followersCount: { $size: { $ifNull: ['$followers', []] } },
          followers: {
            $map: {
              input: '$followerDetails',
              as: 'f',
              in: {
                userId: { $toString: '$$f._id' },
                username: '$$f.username',
                profilePicture: { $ifNull: ['$$f.userProfilePicture', ''] }
              }
            }
          },
          // Post data
          postId: { $toString: '$posts._id' },
          images: '$posts.images',
          caption: { $ifNull: ['$posts.caption', ''] },
          likesCount: { $size: { $ifNull: ['$posts.likes', []] } },
          savedCount: { $size: { $ifNull: ['$posts.savedBy', []] } },
          savedBy: {
            $map: {
              input: { $ifNull: ['$posts.savedBy', []] },
              as: 'id',
              in: { $toString: '$$id' }
            }
          },
          isSavedByMe: currentUserId
            ? { $in: [currentUserId, { $ifNull: ['$posts.savedBy', []] }] }
            : false,
          isFollowing: currentUserId
            ? { $in: [currentUserId, { $ifNull: ['$followers', []] }] }
            : false,
          createdAt: '$posts.createdAt',
          // Reviews with rating, reviewer name & picture
          reviews: {
            $map: {
              input: { $ifNull: ['$posts.comments', []] },
              as: 'c',
              in: {
                reviewId: { $toString: '$$c._id' },
                text: { $ifNull: ['$$c.text', ''] },
                rating: { $ifNull: ['$$c.rating', 0] }, // ⭐ Added rating field
                createdAt: '$$c.createdAt',
                reviewerId: { $toString: '$$c.userId' },
                reviewerName: {
                  $let: {
                    vars: {
                      reviewer: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: '$reviewerDetails',
                              cond: { $eq: ['$$this._id', '$$c.userId'] }
                            }
                          },
                          0
                        ]
                      }
                    },
                    in: { $ifNull: ['$$reviewer.username', 'Unknown User'] }
                  }
                },
                reviewerProfilePicture: {
                  $let: {
                    vars: {
                      reviewer: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: '$reviewerDetails',
                              cond: { $eq: ['$$this._id', '$$c.userId'] }
                            }
                          },
                          0
                        ]
                      }
                    },
                    in: { $ifNull: ['$$reviewer.userProfilePicture', ''] }
                  }
                }
              }
            }
          }
        }
      },
      // Optional: Limit results if needed (e.g., 50 latest posts)
      // { $limit: 50 }
    ]);
    res.json({
      success: true,
      message: "Gotten business showcase successfully",
      count: posts.length,
      showcase: posts
    });
  } catch (err) {
    console.error('getBusinessShowcase error →', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};


// exports.getBusinessShowcase = async (req, res) => {
//   try {
//     const currentUserId = req.user?._id;

//     const posts = await User.aggregate([
//       { $match: { accountType: 'Business', 'posts.0': { $exists: true } } },
//       { $unwind: '$posts' },
//       { $match: { 'posts.images.0': { $exists: true } } },

//       // Lookup follower details
//       {
//         $lookup: {
//           from: 'users',
//           localField: 'followers',
//           foreignField: '_id',
//           as: 'followerDetails'
//         }
//       },

//       // Lookup reviewer (commenter) details for this post
//       {
//         $lookup: {
//           from: 'users',
//           localField: 'posts.comments.userId',
//           foreignField: '_id',
//           as: 'reviewerDetails'
//         }
//       },

//       // Sort by newest post first
//       { $sort: { 'posts.createdAt': -1 } },

//       {
//         $project: {
//           _id: 0,
//           businessName: { $ifNull: ['$businessName', '$username'] },
//           businessId: { $toString: '$_id' },
//           profilePicture: { $ifNull: ['$userProfilePicture', ''] },

//           followersCount: { $size: { $ifNull: ['$followers', []] } },
//           followers: {
//             $map: {
//               input: '$followerDetails',
//               as: 'f',
//               in: {
//                 userId: { $toString: '$$f._id' },
//                 username: '$$f.username',
//                 profilePicture: { $ifNull: ['$$f.userProfilePicture', ''] }
//               }
//             }
//           },

//           postId: { $toString: '$posts._id' },
//           images: '$posts.images',
//           caption: { $ifNull: ['$posts.caption', ''] },
//           likesCount: { $size: { $ifNull: ['$posts.likes', []] } },
//           savedCount: { $size: { $ifNull: ['$posts.savedBy', []] } },
//           savedBy: { $map: { input: { $ifNull: ['$posts.savedBy', []] }, as: 'id', in: { $toString: '$$id' } } },
//           isSavedByMe: currentUserId
//             ? { $in: [currentUserId, { $ifNull: ['$posts.savedBy', []] }] }
//             : false,
//           isFollowing: currentUserId
//             ? { $in: [currentUserId, { $ifNull: ['$followers', []] }] }
//             : false,

//           createdAt: '$posts.createdAt',

//           reviews: {
//             $map: {
//               input: { $ifNull: ['$posts.comments', []] },
//               as: 'c',
//               in: {
//                 reviewId: { $toString: '$$c._id' },
//                 text: '$$c.text',
//                 createdAt: '$$c.createdAt',
//                 reviewerId: { $toString: '$$c.userId' },
//                 reviewerName: {
//                   $let: {
//                     vars: {
//                       reviewer: {
//                         $arrayElemAt: [
//                           {
//                             $filter: {
//                               input: '$reviewerDetails',
//                               cond: { $eq: ['$$this._id', '$$c.userId'] }
//                             }
//                           },
//                           0
//                         ]
//                       }
//                     },
//                     in: { $ifNull: ['$$reviewer.username', 'Unknown User'] }
//                   }
//                 },
//                 reviewerProfilePicture: {
//                   $let: {
//                     vars: {
//                       reviewer: {
//                         $arrayElemAt: [
//                           {
//                             $filter: {
//                               input: '$reviewerDetails',
//                               cond: { $eq: ['$$this._id', '$$c.userId'] }
//                             }
//                           },
//                           0
//                         ]
//                       }
//                     },
//                     in: { $ifNull: ['$$reviewer.userProfilePicture', null] }
//                   }
//                 }
//               }
//             }
//           }
//         }
//       }
//     ]);

//     res.json({ success: true, count: posts.length, showcase: posts });
//   } catch (err) {
//     console.error('getBusinessShowcase error →', err);
//     res.status(500).json({ success: false, message: err.message });
//   }
// };

const findPostOwner = async (postId) => {
  const result = await User.aggregate([
    { $unwind: '$posts' },
    { $match: { 'posts._id': new mongoose.Types.ObjectId(postId) } },
    {
      $project: {
        ownerId: '$_id',
        accountType: 1,
        username: 1,
        businessName: { $ifNull: ['$businessName', '$username'] },
        profilePicture: 1,
        userProfilePicture: 1,
        post: '$posts'
      }
    }
  ]);
  return result[0] || null;
};

// LIKE → ONLY FOR PERSONAL ACCOUNTS
exports.likeShowcasePost = catchAsync(async (req, res) => {
  const { postId } = req.params;
  const userId = req.user._id;
  // Use ObjectId instances to ensure embedded document matching works reliably
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const postData = await findPostOwner(postId);
  if (!postData) return res.status(404).json({ success: false, message: 'Post not found' });

  // BLOCK LIKE ON BUSINESS POSTS
  // if (postData.accountType === 'Business') {
  //   return res.status(403).json({ success: false, message: 'Cannot like business showcase posts' });
  // }

  const alreadyLiked = postData.post.likes?.some(id => id.toString() === userObjectId.toString());
  const updateOp = alreadyLiked
    ? { $pull: { 'posts.$.likes': userObjectId } }
    : { $addToSet: { 'posts.$.likes': userObjectId } };

  await User.updateOne(
    { _id: new mongoose.Types.ObjectId(postData.ownerId), 'posts._id': new mongoose.Types.ObjectId(postId) },
    updateOp
  );
  // Re-fetch post to get the updated arrays
  const updatedPostData = await findPostOwner(postId);
  const updatedPost = updatedPostData?.post || { likes: [], savedBy: [] };

  const likesArray = updatedPost.likes ? updatedPost.likes.map(id => id.toString()) : [];
  const likesCount = likesArray.length;
  const savedByArray = updatedPost.savedBy ? updatedPost.savedBy.map(id => id.toString()) : [];
  const savedCount = savedByArray.length;
  const isLiked = likesArray.some(id => id === userObjectId.toString());

  // Real-time update (include arrays so front-end can sync quickly)
  const io = getIo();
  io.to(`user_${postData.ownerId}`).emit('postLiked', {
    postId,
    isLiked,
    likesCount,
    likes: likesArray,
    savedBy: savedByArray,
    liker: { _id: userId, username: req.user.username }
  });

  // Enrich comments similarly to getSingleShowcase
  let enrichedComments = [];
  if (updatedPost.comments && updatedPost.comments.length > 0) {
    const commentUserIds = updatedPost.comments.map(c => (c.userId || c.user)).filter(Boolean);
    const commenters = await User.find(
      { _id: { $in: commentUserIds } },
      { _id: 1, username: 1, userProfilePicture: 1 }
    ).lean();

    const commenterMap = {};
    commenters.forEach(c => { commenterMap[c._id.toString()] = c; });

    enrichedComments = updatedPost.comments.map(c => ({
      _id: (c._id || '').toString(),
      text: c.text || '',
      userId: (c.userId || c.user)?.toString() || null,
      username: commenterMap[(c.userId || c.user)?.toString()]?.username || 'Unknown',
      userProfilePicture: commenterMap[(c.userId || c.user)?.toString()]?.userProfilePicture || null,
      rating: c.rating || null,
      createdAt: c.createdAt
    }));
  }

  // Build showcase object matching getSingleShowcase shape
  const showcase = {
    postId: updatedPost._id?.toString() || postId,
    userId: updatedPostData.ownerId?.toString() || postData.ownerId.toString(),
    username: updatedPostData.username || updatedPostData.businessName || '',
    userProfilePicture: updatedPostData.userProfilePicture || updatedPostData.profilePicture || null,
    businessName: updatedPostData.businessName || updatedPostData.username || '',
    accountType: updatedPostData.accountType,
    images: updatedPost.images || [],
    caption: updatedPost.caption || '',
    likes: likesArray,
    likesCount,
    comments: enrichedComments,
    commentCount: enrichedComments.length,
    savedBy: savedByArray,
    savedCount,
    createdAt: updatedPost.createdAt,
    updatedAt: updatedPost.updatedAt
  };

  res.json({ success: true, isLiked, showcase });
});

// COMMENT → ONLY FOR BUSINESS ACCOUNTS
exports.commentOnShowcasePost = catchAsync(async (req, res) => {
  const { postId } = req.params;
  const { text } = req.body;
  const userId = req.user._id;

  if (!text?.trim()) {
    return res.status(400).json({ success: false, message: 'Comment required' });
  }

  // 1. Initial fetch
  const postData = await findPostOwner(postId);
  if (!postData) {
    return res.status(404).json({ success: false, message: 'Post not found' });
  }

  // if (postData.accountType === 'Business' && req.user.accountType !== 'Business') {
  //   return res.status(403).json({ 
  //     success: false, 
  //     message: 'Only business accounts can comment on business showcase posts' 
  //   });
  // }

  const commenterName = req.user.businessName || req.user.username;
  const commenterProfilePicture = req.user.profilePicture || req.user.userProfilePicture || null;

  const newComment = {
    _id: new mongoose.Types.ObjectId(),
    userId: userId,
    username: commenterName,
    userProfilePicture: commenterProfilePicture,
    text: text.trim(),
    createdAt: new Date(),
  };

  // 3. Perform the update
  const updateResult = await User.updateOne(
    { _id: postData.ownerId, 'posts._id': postId },
    { $push: { 'posts.$.comments': newComment } }
  );

  // If nothing was modified, something went wrong with the query
  // if (updateResult.matchedCount === 0) {
  //   console.error('No document matched the query — post may not exist or ownerId wrong');
  //   return res.status(404).json({ success: false, message: 'Post not found during update' });
  // }
  // if (updateResult.modifiedCount === 0) {
  //   console.warn('Document matched but not modified — possible schema issue or duplicate?');
  // }

  // 4. RE-FETCH the updated post
  const updatedPostData = await findPostOwner(postId);

  if (!updatedPostData || !updatedPostData.post) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve updated post' });
  }

  const post = updatedPostData.post;

  const likesArray = post.likes ? post.likes.map(id => id.toString()) : [];
  const savedByArray = post.savedBy ? post.savedBy.map(id => id.toString()) : [];
  const allComments = post.comments || [];
  const commentsCount = allComments.length;

  // Socket.io emit
  const io = getIo();
  io.to(`user_${postData.ownerId}`).emit('postCommented', {
    postId,
    comment: { ...newComment },
    commentsCount,
    commenter: {
      _id: userId,
      username: commenterName,
      profilePicture: commenterProfilePicture || '',
    },
  });

  const showcase = {
    postId: post._id?.toString() || postId,
    userId: updatedPostData.ownerId?.toString(),
    username: updatedPostData.username || updatedPostData.businessName || '',
    userProfilePicture: updatedPostData.userProfilePicture || updatedPostData.profilePicture || null,
    businessName: updatedPostData.businessName || updatedPostData.username || '',
    accountType: updatedPostData.accountType,
    images: post.images || [],
    caption: post.caption || '',
    likes: likesArray,
    likesCount: likesArray.length,
    comments: allComments,
    commentCount: commentsCount,
    savedBy: savedByArray,
    savedCount: savedByArray.length,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt || new Date(),
  };

  res.status(201).json({
    success: true,
    showcase,
  });
});

exports.reviewShowcasePost = catchAsync(async (req, res) => {
  const { postId } = req.params;
  const { text } = req.body;
  const userId = req.user._id;

  if (!text?.trim()) {
    return res.status(400).json({ success: false, message: 'Comment required' });
  }

  // 1. Find post owner
  const postData = await findPostOwner(postId);
  if (!postData) {
    return res.status(404).json({ success: false, message: 'Post not found' });
  }

  // 2. Business Restriction Logic
  if (postData.accountType === 'Business' && req.user.accountType !== 'Business') {
    return res.status(403).json({
      success: false,
      message: 'Only business accounts can comment on business showcase posts'
    });
  }

  // 3. Create the comment using your SCHEMA keys
  // Note: We use req.user data to avoid an extra DB hit since it's already in the request
  const newComment = {
    _id: new mongoose.Types.ObjectId(),
    userId: userId, 
    username: req.user.businessName || req.user.username, // Matches Schema
    userProfilePicture: req.user.userProfilePicture || req.user.profilePicture || null, // Matches Schema
    text: text.trim(),
    createdAt: new Date()
  };

  // 4. Update the DB
  const updateResult = await User.updateOne(
    { _id: postData.ownerId, 'posts._id': postId },
    { $push: { 'posts.$.comments': newComment } }
  );

  if (updateResult.modifiedCount === 0) {
    return res.status(500).json({ success: false, message: 'Failed to add comment' });
  }

  // 5. Socket Notification
  const io = getIo();
  io.to(`user_${postData.ownerId}`).emit('postCommented', {
    postId,
    comment: newComment,
    commenter: {
      _id: userId.toString(),
      username: newComment.username,
      profilePicture: newComment.userProfilePicture,
    },
  });

  res.status(201).json({
    success: true,
    message: "Review added successfully",
    comment: newComment,
  });
});
// REVIEW → For adding reviews to showcase posts (supports rating + optional text)
// REVIEW → Allow Personal accounts to review showcase posts (mainly Business ones)
// Enriched reviewer info sent via socket and potentially in response
// exports.reviewShowcasePost = catchAsync(async (req, res) => {
//   const { postId } = req.params;
//   const { text } = req.body; // rating optional for now
//   const userId = req.user._id;
//   const accountType = req.user.accountType;

//   // Optional: Allow only Personal users to review (or both — adjust as needed)
//   // Currently allowing Personal users (unlike old version that blocked them)
//   // Remove this block if you want both Personal & Business to review
//   // if (accountType !== 'Personal') {
//   //   return res.status(403).json({ success: false, message: 'Only personal accounts can review showcase posts' });
//   // }

//   if (!postId) {
//     return res.status(400).json({ success: false, message: 'postId is required' });
//   }

//   if (!text?.trim() && !rating) {
//     return res.status(400).json({ success: false, message: 'Either text or rating is required' });
//   }

//   // Optional rating validation (uncomment when you enable rating)
//   // let parsedRating = null;
//   // if (rating !== undefined) {
//   //   parsedRating = typeof rating === 'string' ? parseInt(rating, 10) : rating;
//   //   if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
//   //     return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
//   //   }
//   // }

//   const postData = await findPostOwner(postId);
//   if (!postData) {
//     return res.status(404).json({ success: false, message: 'Post not found' });
//   }

//   // Determine reviewer display name and profile picture (consistent with commentOnShowcasePost)
//   const reviewerName = accountType === 'Business' 
//     ? (req.user.businessName || req.user.username)
//     : req.user.username;

//   const reviewerProfilePicture = req.user.userProfilePicture || req.user.profilePicture || null;

//   const newReview = {
//     _id: new mongoose.Types.ObjectId(),
//     user: userId,                    // Keep as 'user' to match existing schema in getBusinessShowcase
//     text: text ? text.trim() : '',
//     // rating: parsedRating,         // Uncomment when enabling
//     createdAt: new Date()
//   };

//   // Push the review (stored in comments array, same as before)
//   await User.updateOne(
//     { _id: postData.ownerId, 'posts._id': postId },
//     { $push: { 'posts.$.comments': newReview } }
//   );

//   // Re-fetch updated post to get accurate count
//   const updatedPostData = await findPostOwner(postId);
//   const reviewsCount = updatedPostData?.post?.comments?.length || 0;

//   // Real-time notification — enriched with full reviewer info
//   const io = getIo();
//   io.to(`user_${postData.ownerId}`).emit('postReviewed', {
//     postId,
//     review: {
//       ...newReview,
//       _id: newReview._id.toString(),
//       user: userId.toString(), // send string ID
//       reviewerId: userId.toString(),
//       reviewerName,
//       reviewerProfilePicture
//     },
//     reviewsCount,
//     reviewer: {
//       _id: userId.toString(),
//       username: reviewerName,
//       profilePicture: reviewerProfilePicture
//     }
//   });

//   // Response matches commentOnShowcasePost style — returns full updated showcase
//   const post = updatedPostData.post;

//   // Enrich all comments/reviews (same logic as in likeShowcasePost & getSingleShowcase)
//   let enrichedComments = [];
//   if (post.comments && post.comments.length > 0) {
//     const commentUserIds = post.comments.map(c => c.user || c.userId).filter(Boolean);
//     const commenters = await User.find(
//       { _id: { $in: commentUserIds } },
//       { _id: 1, username: 1, userProfilePicture: 1, businessName: 1, accountType: 1 }
//     ).lean();

//     const commenterMap = {};
//     commenters.forEach(c => {
//       commenterMap[c._id.toString()] = c;
//     });

//     enrichedComments = post.comments.map(c => {
//       const commenter = commenterMap[c.user?.toString() || c.userId?.toString()];
//       const name = commenter
//         ? (commenter.accountType === 'Business' ? (commenter.businessName || commenter.username) : commenter.username)
//         : 'Unknown User';

//       return {
//         _id: c._id?.toString(),
//         text: c.text || '',
//         rating: c.rating || null,
//         createdAt: c.createdAt,
//         reviewerId: (c.user || c.userId)?.toString(),
//         reviewerName: name,
//         reviewerProfilePicture: commenter?.userProfilePicture || commenter?.profilePicture || null
//       };
//     });
//   }

//   const showcase = {
//     postId: post._id?.toString(),
//     userId: postData.ownerId?.toString(),
//     username: postData.username || postData.businessName || '',
//     userProfilePicture: postData.userProfilePicture || postData.profilePicture || null,
//     businessName: postData.businessName || postData.username,
//     accountType: postData.accountType,
//     images: post.images || [],
//     caption: post.caption || '',
//     likes: post.likes ? post.likes.map(id => id.toString()) : [],
//     likesCount: post.likes ? post.likes.length : 0,
//     comments: enrichedComments,        // Now fully enriched reviews
//     commentCount: enrichedComments.length,
//     savedBy: post.savedBy ? post.savedBy.map(id => id.toString()) : [],
//     savedCount: post.savedBy ? post.savedBy.length : 0,
//     createdAt: post.createdAt,
//     updatedAt: post.updatedAt || new Date()
//   };

//   res.status(201).json({
//     success: true,
//     message: 'Review added successfully',
//     showcase
//   });
// });

// SAVE → WORKS FOR BOTH BUSINESS & PERSONAL
exports.saveShowcasePost = catchAsync(async (req, res) => {
  const { postId } = req.params;
  const userId = req.user._id;

  // Find the post and its owner
  const postData = await findPostOwner(postId);
  if (!postData) {
    return res.status(404).json({ success: false, message: 'Post not found' });
  }

  const { ownerId, post } = postData;

  // Check if the user has already saved this post
  const alreadySaved = post.savedBy?.some(id => id.toString() === userId.toString());

  if (alreadySaved) {
    // UNSAVE: Remove user from savedBy and decrement count
    await User.updateOne(
      { _id: ownerId, 'posts._id': postId },
      {
        $pull: { 'posts.$.savedBy': userId },   // Remove user ID
        $inc: { 'posts.$.saved': -1 }           // Decrement saved count
      }
    );

    // Re-fetch updated post to get accurate count
    const updated = await findPostOwner(postId);
    const newSavedCount = updated?.post?.saved || 0;

    return res.json({
      success: true,
      message: 'Post unsaved',
      isSaved: false,
      savedCount: newSavedCount,
      savedPost: updated.post // optional: return updated post data
    });
  } else {
    // SAVE: Add user to savedBy and increment count
    await User.updateOne(
      { _id: ownerId, 'posts._id': postId },
      {
        $addToSet: { 'posts.$.savedBy': userId }, // Prevent duplicates
        $inc: { 'posts.$.saved': 1 }
      }
    );

    // Re-fetch to ensure accurate saved count (in case of race conditions)
    const updated = await findPostOwner(postId);
    const newSavedCount = updated?.post?.saved || 1;

    return res.json({
      success: true,
      message: 'Post saved',
      isSaved: true,
      savedCount: newSavedCount,
      savedPost: updated.post
    });
  }
});
// SEND / SHARE → WORKS FOR BOTH + DM + External Platforms
exports.sendShowcasePost = catchAsync(async (req, res) => {
  const { postId } = req.params;
  const { toUserId, platform } = req.body; // platform: 'dm', 'whatsapp', 'twitter', etc.

  const postData = await findPostOwner(postId);
  if (!postData) return res.status(404).json({ success: false, message: 'Post not found' });

  const sharedContent = {
    postId,
    fromUser: {
      _id: req.user._id,
      username: req.user.username,
      profilePicture: req.user.profilePicture
    },
    owner: {
      _id: postData.ownerId,
      name: postData.businessName || postData.username,
      accountType: postData.accountType
    },
    images: postData.post.images?.slice(0, 3),
    caption: postData.post.caption || ''
  };

  const io = getIo();

  if (toUserId && platform === 'dm') {
    // Send to DM
    io.to(`user_${toUserId}`).emit('receivedSharedPost', sharedContent);
    res.json({ success: true, message: 'Sent to DM!' });
  } 
  else if (platform) {
    // Return share links for external platforms
    const postUrl = `https://gemsfind.com/showcase/${postId}`;
    const text = encodeURIComponent(`${req.user.username} shared a showcase: "${sharedContent.caption}"`);
    const imageUrl = encodeURIComponent(sharedContent.images[0]);

    const shareLinks = {
      whatsapp: `https://wa.me/?text=${text}%20${postUrl}`,
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${postUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${postUrl}`,
      telegram: `https://t.me/share/url?url=${postUrl}&text=${text}`
    };

    res.json({ success: true, shareLinks });
  }
  else {
    return res.status(400).json({ success: false, message: 'Specify toUserId or platform' });
  }
});

exports.searchShowcase = async (req, res) => {
  try {
    const { q, acctType } = req.query;

    // Require authenticated user so we can branch by accountType
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Search query must be at least 2 characters.' });
    }

    const searchRegex = new RegExp(q.trim(), 'i'); // case-insensitive

    // Determine which pipeline to run: explicit query override `acctType` or the requester's accountType
    const targetType = (acctType || req.user.accountType || 'Personal').toString();

    let results = [];

    if (targetType === 'Business') {
      // Business pipeline — returns business-styled shape
      results = await User.aggregate([
        { $match: { accountType: 'Business', 'posts.images.0': { $exists: true } } },
        { $unwind: '$posts' },
        { $match: { 'posts.images.0': { $exists: true }, 'posts.caption': { $regex: searchRegex } } },
        {
          $group: {
            _id: '$_id',
            businessName: { $first: { $ifNull: ['$businessName', '$username'] } },
            businessId: { $first: { $toString: '$_id' } },
            profilePicture: { $first: '$profilePicture' },
            post: { $first: '$posts' }
          }
        },
        {
          $project: {
            _id: 0,
            businessId: 1,
            businessName: 1,
            profilePicture: 1,
            postId: '$post._id',
            images: { $slice: ['$post.images', 3] },
            caption: { $ifNull: ['$post.caption', ''] },
            reviews: {
              $map: {
                input: { $ifNull: ['$post.comments', []] },
                as: 'c',
                in: { $ifNull: ['$$c.text', ''] }
              }
            },
            createdAt: '$post.createdAt',
            saved: { $size: { $ifNull: ['$post.savedBy', []] } }
          }
        },
        { $sample: { size: 30 } }
      ]);
    } else {
      // Personal pipeline — returns personal-styled shape (keeps commenter enrichment)
      results = await User.aggregate([
        { $match: { accountType: 'Personal' } },
        { $unwind: '$posts' },
        { $match: { 'posts.images.0': { $exists: true }, 'posts.caption': { $regex: searchRegex } } },
        { $sample: { size: 100 } },
        {
          $lookup: {
            from: 'users',
            localField: 'posts.comments.userId',
            foreignField: '_id',
            as: 'commenters'
          }
        },
        {
          $addFields: {
            'posts.comments': {
              $map: {
                input: '$posts.comments',
                as: 'comment',
                in: {
                  _id: '$$comment._id',
                  text: '$$comment.text',
                  userId: '$$comment.userId',
                  createdAt: '$$comment.createdAt',
                  username: {
                    $let: {
                      vars: {
                        commenter: {
                          $arrayElemAt: [
                            {
                              $filter: {
                                input: '$commenters',
                                cond: { $eq: ['$$this._id', '$$comment.userId'] }
                              }
                            },
                            0
                          ]
                        }
                      },
                      in: '$$commenter.username'
                    }
                  },
                  profilePicture: {
                    $let: {
                      vars: {
                        commenter: {
                          $arrayElemAt: [
                            {
                              $filter: {
                                input: '$commenters',
                                cond: { $eq: ['$$this._id', '$$comment.userId'] }
                              }
                            },
                            0
                          ]
                        }
                      },
                      in: '$$commenter.userProfilePicture'
                    }
                  }
                }
              }
            }
          }
        },
        {
          $project: {
            _id: 0,
            userId: { $toString: '$_id' },
            username: 1,
            profilePicture: '$userProfilePicture',
            postId: '$posts._id',
            images: { $slice: ['$posts.images', 3] },
            caption: { $ifNull: ['$posts.caption', ''] },
            likes: { $size: { $ifNull: ['$posts.likes', []] } },
            commentCount: { $size: { $ifNull: ['$posts.comments', []] } },
            comments: { $slice: [{ $ifNull: ['$posts.comments', []] }, -3] },
            saved: { $size: { $ifNull: ['$posts.savedBy', []] } },
            createdAt: '$posts.createdAt'
          }
        },
        { $sample: { size: 30 } }
      ]);
    }

    if (!results || results.length === 0) {
      return res.status(404).json({ success: false, message: 'No posts found matching your search.' });
    }

    return res.status(200).json({ success: true, count: results.length, message: 'Posts found', showcase: results });
  } catch (err) {
    console.error('searchShowcase error →', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};