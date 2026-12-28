export default {
  base: '',
  messages: true,
  headers: key => ({ authorization: `Bearer ${key}` })
};
