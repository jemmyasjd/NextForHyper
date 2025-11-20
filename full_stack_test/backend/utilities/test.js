const Utility = require('./common'); // Adjust path to your Utility module/
const data = "123123"
const encrypted = Utility.encrypt(data);
console.log('Encrypted:', encrypted);


// const des = "a4J8XBAVfaJIyOMN2483jBkIZOO7Jf8duQ60ax7WXEYXdehqTMqs0jP1wM8LYp5d"

// const decrypted = Utility.decryptPlain(des);
// console.log('Decrypted:', decrypted);

