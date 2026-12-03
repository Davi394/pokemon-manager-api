// Contrato de criptografia de senha: o Domínio não conhece o bcrypt
export interface HashProvider {
  generateHash(payload: string): Promise<string>;
  compareHash(payload: string, hashed: string): Promise<boolean>;
}
