const COMMON_PATTERNS = [
  'password',
  'contrasena',
  'contraseña',
  'qwerty',
  'asdfgh',
  '123456',
  '654321',
  'abc123',
  '111111',
  'admin',
  'kloze',
  'iloveyou',
  'tequiero',
];

const SYMBOLS = /[!@#$%^&*()_+\-=[\]{};'\\:"|<>?,./`~]/;

export function checkPassword(password: string, email: string) {
  const lower = password.toLowerCase();
  const user = email.split('@')[0].trim().toLowerCase();

  return [
    { label: 'Al menos 10 caracteres', met: password.length >= 10 },
    { label: 'Mayúsculas y minúsculas', met: /[A-Z]/.test(password) && /[a-z]/.test(password) },
    { label: 'Un número', met: /\d/.test(password) },
    { label: 'Un símbolo, como - . ! o ?', met: SYMBOLS.test(password) },
    {
      label: 'Sin tu correo ni palabras fáciles de adivinar',
      met:
        password.length > 0 &&
        !COMMON_PATTERNS.some((pattern) => lower.includes(pattern)) &&
        !(user.length >= 3 && lower.includes(user)),
    },
  ];
}

export function isStrongPassword(password: string, email: string) {
  return checkPassword(password, email).every(({ met }) => met);
}
