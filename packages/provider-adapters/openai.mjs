export default {
  base: 'https://api.openai.com/v1',
  messages: false,
  headers: key => ({ authorization: `Bearer ${key}` })
};
