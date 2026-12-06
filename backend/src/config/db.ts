
import { MongoClient, Db } from 'mongodb';

let client: MongoClient;
let database: Db;

export async function connectToDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME;

  if (!uri || !dbName) {
    throw new Error('MongoDB environment variables are missing');
  }

  client = new MongoClient(uri);

  await client.connect();

  database = client.db(dbName);

  console.log(`Connected to MongoDB: ${dbName}`);

  return database;
}

export function getDatabase(): Db {
  if (!database) {
    throw new Error('Database has not been connected');
  }

  return database;
}
export function getMongoClient(): MongoClient {
  if (!client) {
    throw new Error('MongoDB client has not been connected');
  }

  return client;
}