import User from "../models/User.js";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Reply from "../models/Reply.js";
import bcrypt from "bcryptjs";
import { signToken } from "../utils/auth.js";

const resolvers = {
  Query: {
    me: async (_, __, { user }) => {
      if (!user) throw new Error("Not authenticated.");
      return user;
    },
    posts: async () => {
      return await Post.find().populate("author");
    },
    post: async (_, { id }) => {
      const post = await Post.findById(id).populate("author");
      return post;
    },
    comments: async (_, { postId }) => {
      const comments = await Comment.find({ post: postId }).populate("author");
      return comments;
    },
    replies: async (_, { commentId }) => {
      const replies = await Reply.find({ comment: commentId }).populate(
        "author"
      );

      return replies;
    },
  },

  Mutation: {
    register: async (_, { username, email, password }) => {
      const existingUser = await User.findOne({ email });
      if (existingUser) throw new Error("Email already registered.");

      const user = new User({ username, email, password });
      await user.save();

      const token = signToken(user);
      return { token, user };
    },
    login: async (_, { email, password }) => {
      const user = await User.findOne({ email });
      if (!user) throw new Error("Invalid credentials.");

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new Error("Invalid credentials.");

      const token = signToken(user);
      return { token, user };
    },

    createPost: async (
      _,
      { title, description, category, mediaType, mediaUrl },
      { user }
    ) => {
      if (!user) throw new Error("Not authenticated.");

      if (!title || title.trim() === "") {
        throw new Error("Title is required.");
      }

      const post = new Post({
        author: user,
        title,
        description,
        category,
        mediaType,
        mediaUrl,
      });

      const savedPost = await post.save();
      return await savedPost.populate("author");
    },

    addComment: async (_, { postId, text }, { user }) => {
      if (!user) throw new Error("Not authenticated.");

      if (!text || text.trim() === "") {
        throw new Error("Content is required.");
      }

      const comment = new Comment({
        post: postId,
        author: user,
        text,
      });

      const savedComment = await comment.save();

      return await savedComment;
    },

    upvotePost: async (_, { id }, { user }) => {
      if (!user) throw new Error("Not authenticated.");

      const post = await Post.findById(id);
      if (!post) throw new Error("Post not found.");

      post.downvotes = post.downvotes.filter(
        (u) => u.toString() !== user.id.toString()
      );

      if (post.upvotes.some((u) => u.toString() === user.id.toString())) {
        post.upvotes = post.upvotes.filter(
          (u) => u.toString() !== user.id.toString()
        );
      } else {
        post.upvotes.push(user.id);
      }

      await post.save();

      return await post.populate("author upvotes downvotes");
    },

    downvotePost: async (_, { id }, { user }) => {
      if (!user) throw new Error("Not authenticated.");
      const post = await Post.findById(id);
      if (!post) throw new Error("Post not found.");

      post.upvotes = post.upvotes.filter(
        (u) => u.toString() !== user.id.toString()
      );

      if (post.downvotes.some((u) => u.toString() === user.id.toString())) {
        post.downvotes = post.downvotes.filter(
          (u) => u.toString() !== user.id.toString()
        );
      } else {
        post.downvotes.push(user.id);
      }

      await post.save();
      return await post.populate("author upvotes downvotes");
    },

    addReply: async (_, { commentId, text }, { user }) => {
      if (!user) throw new Error("Not authenticated.");
      if (!text || text.trim() === "")
        throw new Error("Reply cannot be empty.");

      const reply = new Reply({ comment: commentId, author: user, text });
      const savedReply = await reply.save();

      return await savedReply.populate("author");
    },

    upvoteComment: async (_, { id }, { user }) => {
      if (!user) throw new Error("Not authenticated.");
      const comment = await Comment.findById(id).populate("author");
      if (!comment) throw new Error("Comment not found.");

      comment.downvotes = comment.downvotes.filter(
        (u) => u.toString() !== user.id.toString()
      );

      if (comment.upvotes.some((u) => u.toString() === user.id.toString())) {
        comment.upvotes = comment.upvotes.filter(
          (u) => u.toString() !== user.id.toString()
        );
      } else {
        comment.upvotes.push(user.id);
      }

      await comment.save();

      return await comment.populate("author upvotes downvotes");
    },

    downvoteComment: async (_, { id }, { user }) => {
      if (!user) throw new Error("Not authenticated.");
      const comment = await Comment.findById(id).populate("author");
      if (!comment) throw new Error("Comment not found.");

      comment.upvotes = comment.upvotes.filter(
        (u) => u.toString() !== user.id.toString()
      );

      if (comment.downvotes.some((u) => u.toString() === user.id.toString())) {
        comment.downvotes = comment.downvotes.filter(
          (u) => u.toString() !== user.id.toString()
        );
      } else {
        comment.downvotes.push(user.id);
      }

      await comment.save();
      return await comment.populate("author upvotes downvotes");
    },

    upvoteReply: async (_, { id }, { user }) => {
      if (!user) throw new Error("Not authenticated.");
      const reply = await Reply.findById(id).populate("author");
      if (!reply) throw new Error("Reply not found.");

      reply.downvotes = reply.downvotes.filter(
        (u) => u.toString() !== user.id.toString()
      );

      if (reply.upvotes.some((u) => u.toString() === user.id.toString())) {
        reply.upvotes = reply.upvotes.filter(
          (u) => u.toString() !== user.id.toString()
        );
      } else {
        reply.upvotes.push(user.id);
      }

      await reply.save();
      return await reply.populate("author upvotes downvotes");
    },

    downvoteReply: async (_, { replyId }, { user }) => {
      if (!user) throw new Error("Not authenticated.");
      const reply = await Reply.findById(replyId).populate("author");
      if (!reply) throw new Error("Reply not found.");

      reply.upvotes = reply.upvotes.filter(
        (u) => u.toString() !== user.id.toString()
      );

      if (reply.downvotes.some((u) => u.toString() === user.id.toString())) {
        reply.downvotes = reply.downvotes.filter(
          (u) => u.toString() !== user.id.toString()
        );
      } else {
        reply.downvotes.push(user.id);
      }

      await reply.save();
      return await reply.populate("author upvotes downvotes");
    },
    deletePost: async (_, { id }, { user }) => {
      if (!user) throw new Error("Not authenticated.");

      const post = await Post.findById(id);
      if (!post) throw new Error("Post not found.");
      if (post.author.toString() !== user.id.toString())
        throw new Error("You are not authorized to delete this post.");

      await Post.findByIdAndDelete(id);

      
      await Comment.deleteMany({ post: id });
      await Reply.deleteMany({
        comment: { $in: (await Comment.find({ post: id })).map((c) => c._id) },
      });

      return true;
    },

    deleteComment: async (_, { id }, { user }) => {
      if (!user) throw new Error("Not authenticated.");

      const comment = await Comment.findById(id);
      if (!comment) throw new Error("Comment not found.");
      if (comment.author.toString() !== user.id.toString())
        throw new Error("You are not authorized to delete this comment.");

      await Comment.findByIdAndDelete(id);

      await Reply.deleteMany({ comment: id });

      return true;
    },

    deleteReply: async (_, { id }, { user }) => {
      if (!user) throw new Error("Not authenticated.");

      const reply = await Reply.findById(id);
      if (!reply) throw new Error("Reply not found.");
      if (reply.author.toString() !== user.id.toString())
        throw new Error("You are not authorized to delete this reply.");

      await Reply.findByIdAndDelete(id);

      return true;
    },
  },
};

export default resolvers;
