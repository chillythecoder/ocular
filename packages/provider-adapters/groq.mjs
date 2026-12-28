export default {
  base: 'https://api.groq.com/openai/v1',
  messages: false,
  headers: key => ({ authorization: `Bearer ${key}` })
};
