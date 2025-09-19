import express from "express";
import { ApolloServer } from "apollo-server-express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import http from "http";

dotenv.config();

import typeDefs from "./graphql/typeDefs.js";
import resolvers from "./graphql/resolvers.js";
import { verifyToken } from "./utils/auth.js";
import User from "./models/User.js";

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

async function start() {
  const app = express();
  const httpServer = http.createServer(app);

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: async ({ req }) => {
      const auth = req.headers.authorization || "";
      const token = auth.startsWith("Bearer ") ? auth.split(" ")[1] : null;

      let user = null;
      if (token) {
        const decoded = verifyToken(token);
        if (decoded?.id) {
          user = await User.findById(decoded.id);
        }
      }
      return { user };
    },
  });

  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });

  await mongoose.connect(MONGO_URI);

  httpServer.listen(PORT, () => {
    console.log(`Server ready at => http://localhost:${PORT}/graphql`);
  });
}

start();
