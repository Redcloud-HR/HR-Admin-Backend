/**
 * Basic Authentication Middleware
 * Validates requests using HTTP Basic Authentication
 * Uses BASIC_AUTH_USERNAME and BASIC_AUTH_PASSWORD from environment variables
 */

const basicAuth = (req, res, next) => {
  // Get credentials from environment variables
  const validUsername = process.env.BASIC_AUTH_USERNAME;
  const validPassword = process.env.BASIC_AUTH_PASSWORD;

  // Check if credentials are configured
  if (!validUsername || !validPassword) {
    return res.status(500).json({
      error: "Basic authentication not configured. Please set BASIC_AUTH_USERNAME and BASIC_AUTH_PASSWORD environment variables."
    });
  }

  // Get the Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Basic ")) {
    // Return 401 Unauthorized with WWW-Authenticate header
    res.setHeader("WWW-Authenticate", 'Basic realm="Authentication Required"');
    return res.status(401).json({
      error: "Authentication required. Please provide Basic Authentication credentials."
    });
  }

  // Extract and decode credentials
  const base64Credentials = authHeader.split(" ")[1];
  const credentials = Buffer.from(base64Credentials, "base64").toString("utf-8");
  const [username, password] = credentials.split(":");

  // Validate credentials
  if (username === validUsername && password === validPassword) {
    // Attach username to request for use in routes if needed
    req.basicAuthUser = username;
    next();
  } else {
    res.setHeader("WWW-Authenticate", 'Basic realm="Authentication Required"');
    return res.status(401).json({
      error: "Invalid credentials. Username or password is incorrect."
    });
  }
};

module.exports = basicAuth;
