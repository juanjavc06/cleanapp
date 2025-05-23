// src/modules/auth/auth.test.ts
import { login } from './services/auth.service';


describe('Auth Service', () => {
  
  
  it('debería loguear correctamente', () => {
    expect(login('admin', '1234')).toBe(true);
  });
  

  it('debería fallar con credenciales incorrectas', () => {
    expect(login('pepe', 'abcd')).toBe(false);
  });

});
