/* v156: the lock of the admin panel (src/admin.js). Never the passcode: only a salted PBKDF2-SHA-256 hash of it, made on Amit's own device
   (first opening of the panel, or `node tools/admin/hash.mjs`). Empty = no code chosen yet, the panel stays shut for everybody. */
const ADMKEY='';
