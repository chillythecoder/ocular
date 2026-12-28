export default {
  base: 'https://api.deepseek.com/v1',
  messages: false,
  headers: key => ({ authorization: `Bearer ${key}` })
};
