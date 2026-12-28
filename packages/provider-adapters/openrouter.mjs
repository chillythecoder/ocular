export default {
  base: 'https://openrouter.ai/api/v1',
  messages: true,
  headers: key => ({ authorization: `Bearer ${key}` })
};
