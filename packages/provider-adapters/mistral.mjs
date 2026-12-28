export default {
  base: 'https://api.mistral.ai/v1',
  messages: false,
  headers: key => ({ authorization: `Bearer ${key}` })
};
