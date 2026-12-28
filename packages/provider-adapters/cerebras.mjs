export default {
  base: 'https://api.cerebras.ai/v1',
  messages: false,
  headers: key => ({ authorization: `Bearer ${key}` })
};
