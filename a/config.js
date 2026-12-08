/* 正式项目由宿主应用提供 userId，并由后端验证真实登录身份。 */
window.INTERNZHIDA_CONFIG = {
  enabled: location.protocol !== 'file:' && !location.hostname.endsWith('github.io'),
  apiBaseUrl: '/api',
  userId: new URLSearchParams(location.search).get('user_id') || 'demo-user',
  jobsPath: '/jobs',
  analysisPath: null, // B实现POST接口后可设为 '/analyze'
  timeoutMs: 10000
};
