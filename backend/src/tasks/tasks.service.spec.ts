import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../integrations/email/email.service';
import { WeatherService } from '../integrations/weather/weather.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  const mockPrismaService = {
    task: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockEmailService = {
    sendTaskCreatedEmail: jest.fn().mockResolvedValue(true),
    sendTaskCompletedEmail: jest.fn().mockResolvedValue(true),
  };

  const mockWeatherService = {
    getWeatherForLocation: jest.fn().mockResolvedValue({
      location: 'London',
      temperature: 20,
      condition: 'Sunny',
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: EmailService, useValue: mockEmailService },
        { provide: WeatherService, useValue: mockWeatherService },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task and trigger confirmation email', async () => {
      const mockCreated = {
        id: 'task-1',
        title: 'New Task',
        status: 'PENDING',
        priority: 'MEDIUM',
        dueDate: null,
        location: 'London',
        attachments: null,
        tags: null,
        userId: 'user-1',
      };

      mockPrismaService.task.create.mockResolvedValue(mockCreated);

      const result = await service.create('user-1', 'user@test.com', 'User One', {
        title: 'New Task',
        location: 'London',
      });

      expect(result.id).toBe('task-1');
      expect(mockEmailService.sendTaskCreatedEmail).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if task does not exist', async () => {
      mockPrismaService.task.findUnique.mockResolvedValue(null);

      await expect(service.findOne('user-1', 'invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if task belongs to another user', async () => {
      mockPrismaService.task.findUnique.mockResolvedValue({
        id: 'task-2',
        userId: 'other-user',
        title: 'Private Task',
      });

      await expect(service.findOne('user-1', 'task-2')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
