const { connect } = require('mongoose');

// Helper to mask credentials in a connection string for safe logging
const maskMongoUri = (uri) => {
  if (!uri) return 'undefined';
  try {
    return uri.replace(/(mongodb(\+srv)?:\/\/)(.*@)/, '$1<credentials_removed>@');
  } catch (e) {
    return '<unable to mask uri>';
  }
};

const mongoConnection = async () => {
  const primaryUri = process.env.ONLINE_MONGO_URI;
  const localUri = process.env.LOCAL_MONGO_URI;

  if (!primaryUri && !localUri) {
    console.error('MongoDB Connection Error: no connection string found in env (ONLINE_MONGO_URI or LOCAL_MONGO_URI).');
    process.exit(1);
  }

  // Prefer ONLINE_MONGO_URI when provided
  const tryUris = [];
  if (primaryUri) tryUris.push({ uri: primaryUri, name: 'ONLINE_MONGO_URI' });
  if (localUri) tryUris.push({ uri: localUri, name: 'LOCAL_MONGO_URI' });

  for (const candidate of tryUris) {
    const { uri, name } = candidate;
    // console.log(`Attempting MongoDB connection using ${name}:`, maskMongoUri(uri));
    try {
      // Mongoose >=6 uses sensible defaults; keep options minimal
      await connect(uri, {
        // bufferCommands: false,
        // maxPoolSize: 10,
        // serverSelectionTimeoutMS: 5000, // 5 seconds timeout
        // socketTimeoutMS: 45000, // 45 seconds socket timeout
      });
      return;
    } catch (error) {
      console.error(`MongoDB connection failed for ${name}:`, error && error.message ? error.message : error);
      // If this was the primary (ONLINE) and a local fallback exists, we'll continue loop and try local next
    }
  }

  console.error('All MongoDB connection attempts failed. Exiting.');
  process.exit(1);
};

module.exports = { mongoConnection };


