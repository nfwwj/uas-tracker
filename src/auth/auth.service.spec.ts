import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { Test } from '@nestjs/testing';

describe('AuthService', () => {
  let authService: AuthService;

   const prisma = {
    user: { findUnique: jest.fn() },
    session: { upsert: jest.fn() },
  }
  const jwt = { signAsync: jest.fn().mockResolvedValue('signed-token') }

  beforeEach(async () => {
    jest.clearAllMocks()

    const moduleRef = await Test.createTestingModule({
        providers: [AuthService, 
          {provide: "PrismaService", useValue: prisma}, //mock service
          { provide: "JwtService", useValue: jwt },  //mock service
        ],
      }).compile();
    
    authService = moduleRef.get(AuthService);
  });

  describe('login', () => {
    it('upsert a session with new sid,and signs JWT containing sub, username and the sid', async () => {

      const result = {}
      expect(await authController.login(data)).toBe(result);
    });
  });
});
