const Utility = require('./common'); // Adjust path to your Utility module/
// const data ="oPaEhFUk50DWrd38wu5MREKL3iwd2J6eFahxkcB"
// const encrypted = Utility.encrypt(data);
// console.log('Encrypted:', encrypted);


const des = "EJv9DL4M/qvm+GVlVxQHXtos4ifbAo2BGGPba4aqkwa0SmMuCg53aij/N+blGhsW"

const decrypted = Utility.decryptPlain(des);
console.log('Decrypted:', decrypted);

