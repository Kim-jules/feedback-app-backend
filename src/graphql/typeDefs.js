import { gql } from "apollo-server-express";

const typeDefs = gql`
  type User {
    id: ID!
    username: String!
    email: String!
    profilePic: String
    bio: String
    followers: [User!]
    following: [User!]
    createdAt: String
    updatedAt: String
  }

  type AuthPayLoad {
    token: String!
    user: User!
  }

  type Post {
    id: ID!
    author: User!
    title: String!
    description: String
    category: Category!
    mediaType: MediaType
    mediaUrl: String
    upvotes: [User!]
    downvotes: [User!]
    comments: [Comment!]
    createdAt: String
    updatedAt: String
  }

  enum Category {
    Tech
    Music
    Sports
    Art
    News
    Education
    General
  }

  enum MediaType {
    IMAGE
    VIDEO
    AUDIO
  }

  type Comment {
    id: ID!
    post: Post!
    author: User!
    text: String!
    replies: [Reply!]
    upvotes: [User!]
    downvotes: [User!]
    createdAt: String
    updatedAt: String
  }

  type Reply {
    id: ID!
    comment: Comment!
    author: User!
    text: String!
    upvotes: [User!]
    downvotes: [User!]
    createdAt: String
    updatedAt: String
  }

  type Query {
    users: [User!]
    user(id: ID!): User
    me: User

    posts: [Post!]
    post(id: ID!): Post

    comments(postId: ID!): [Comment!]

    replies(commentId: ID!): [Reply!]
  }

  type Mutation {
    # User
    register(username: String!, email: String!, password: String!): AuthPayLoad
    login(email: String!, password: String!): AuthPayLoad

    # Post
    createPost(
      title: String!
      description: String
      category: Category!
      mediaType: MediaType
      mediaUrl: String
    ): Post
    deletePost(id: ID!): Boolean

    # Comment
    addComment(postId: ID!, text: String!): Comment
    deleteComment(id: ID!): Boolean

    # Reply
    addReply(commentId: ID!, text: String!): Reply
    deleteReply(id: ID!): Boolean

    # Voting
    upvotePost(id: ID!): Post
    downvotePost(id: ID!): Post
    upvoteComment(id: ID!): Comment
    downvoteComment(id: ID!): Comment
    upvoteReply(id: ID!): Reply
    downvoteReply(id: ID!): Reply
  }
`;

export default typeDefs;
