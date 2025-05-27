// src/modules/auth/auth.test.ts
import { login } from './services/auth.service';


describe('Auth Service', () => {

  //Ocupo que el correo sea unico.
  //Ocupo que el telfono tenga formato de telefono.
  //
  
  it('debería loguear correctamente', () => {
    expect(login('admin', '1234')).toBe(true);
  });
  

  it('debería fallar con credenciales incorrectas', () => {
    expect(login('pepe', 'abcd')).toBe(false);
  });
  

  //Quiero una prueba unitaria para poder probar si el correo es correcto.



});


//