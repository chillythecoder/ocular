export default {
  base: 'https://api.together.xyz/v1',
  messages: false,
  headers: key => ({ authorization: `Bearer ${key}` })
};
