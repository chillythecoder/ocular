export default {
  base: 'https://api.fireworks.ai/inference/v1',
  messages: false,
  headers: key => ({ authorization: `Bearer ${key}` })
};
