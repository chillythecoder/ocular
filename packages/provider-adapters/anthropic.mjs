export default {
  base: 'https://api.anthropic.com/v1',
  messages: true,
  headers: key => ({ 'x-api-key': key, 'anthropic-version': '2023-06-01' })
};
