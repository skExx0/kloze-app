const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Confirma tu correo antes de entrar.',
  user_already_exists: 'Ya existe una cuenta con ese correo.',
  email_address_invalid: 'Ese correo no es válido.',
  validation_failed: 'Revisa el correo y la contraseña.',
  weak_password: 'La contraseña es demasiado débil.',
  same_password: 'La contraseña nueva tiene que ser distinta de la actual.',
  over_email_send_rate_limit: 'Se han enviado demasiados correos. Prueba más tarde.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos.',
  invalid_invite_code: 'No existe ningún círculo con ese código.',
  too_many_attempts: 'Demasiados códigos incorrectos. Prueba dentro de una hora.',
  circle_full: 'Este círculo no admite a más gente.',
  too_many_circles: 'Puedes estar en un máximo de 10 círculos.',
  too_many_zones: 'Un círculo puede tener un máximo de 20 zonas.',
  not_owner: 'Solo quien administra el círculo puede hacer eso.',
  lock_unavailable: 'Activa antes una huella o un PIN en los ajustes del teléfono.',
  background_needed:
    'Este perfil necesita el permiso de ubicación «Permitir todo el tiempo». Actívalo en Permisos.',
  low_battery: 'Con menos del 15 % de batería no se puede usar Tiempo real.',
  not_sharing: 'Primero tienes que estar compartiendo tu ubicación en un círculo.',
  location_unavailable: 'No se pudo obtener tu ubicación. Comprueba que el GPS está activado.',
};

export function errorMessage(error: unknown) {
  const { code, message } = (error ?? {}) as { code?: string; message?: string };
  return (
    MESSAGES[code ?? ''] ??
    MESSAGES[message ?? ''] ??
    'Algo ha fallado. Comprueba tu conexión e inténtalo de nuevo.'
  );
}
