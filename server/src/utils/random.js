const crypto = require('crypto');

const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');

const digits = '0123456789';
const alphaNum = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateCode(length = 6, alphabet = alphaNum) {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += alphabet[crypto.randomInt(0, alphabet.length)];
  }
  return out;
}

const generateOtp = () => generateCode(6, digits);
const generateRoomCode = () => generateCode(6, alphaNum);

const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

module.exports = { randomToken, generateCode, generateOtp, generateRoomCode, hashToken };
