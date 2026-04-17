export function generateRoomCode(): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  
  for (let i = 0; i < 6; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    code += characters[randomIndex];
  }
  
  return code;
}

export function isCodeUnique(code: string, existingCodes: Set<string>): boolean {
  return !existingCodes.has(code);
}

export function generateUniqueRoomCode(existingCodes: Set<string>): string {
  let code: string;
  let attempts = 0;
  const maxAttempts = 100;
  
  do {
    code = generateRoomCode();
    attempts++;
    
    if (attempts >= maxAttempts) {
      throw new Error('Не удалось сгенерировать уникальный код комнаты');
    }
  } while (!isCodeUnique(code, existingCodes));
  
  return code;
}
