const LOCAL_SUPERUSER_CREDENTIALS = {
  username: 'superuser',
  password: '123456',
} as const;

export const validateLocalCredentials = (username: string, password: string) =>
  username.trim() === LOCAL_SUPERUSER_CREDENTIALS.username && password === LOCAL_SUPERUSER_CREDENTIALS.password;
