export default {
  base: 'https://generativelanguage.googleapis.com/v1beta/openai',
  messages: false,
  headers: key => ({ authorization: `Bearer ${key}` })
};
