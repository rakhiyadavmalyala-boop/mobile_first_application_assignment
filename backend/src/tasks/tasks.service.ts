import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';
import { EmailService } from '../integrations/email/email.service';
import { WeatherService, WeatherData } from '../integrations/weather/weather.service';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
    private weatherService: WeatherService,
  ) {}

  async create(
    userId: string,
    userEmail: string,
    userName: string,
    dto: CreateTaskDto,
  ) {
    const attachmentsJson = dto.attachments
      ? typeof dto.attachments === 'string'
        ? dto.attachments
        : JSON.stringify(dto.attachments)
      : null;

    const tagsJson = dto.tags
      ? typeof dto.tags === 'string'
        ? dto.tags
        : JSON.stringify(dto.tags)
      : null;

    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description || null,
        status: dto.status || 'PENDING',
        priority: dto.priority || 'MEDIUM',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        location: dto.location || null,
        attachments: attachmentsJson,
        tags: tagsJson,
        userId,
      },
    });

    // Send confirmation email asynchronously
    this.emailService
      .sendTaskCreatedEmail(userEmail, userName, {
        title: task.title,
        priority: task.priority,
        dueDate: task.dueDate,
        location: task.location,
      })
      .catch((err) => this.logger.error('Failed to send task creation email', err));

    // Fetch weather if location is provided
    let weather: WeatherData | null = null;
    if (task.location) {
      weather = await this.weatherService.getWeatherForLocation(task.location);
    }

    return this.formatTask(task, weather);
  }

  async findAll(userId: string, filter: FilterTasksDto) {
    const page = Number(filter.page) || 1;
    const limit = Number(filter.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.priority) {
      where.priority = filter.priority;
    }

    if (filter.search && filter.search.trim()) {
      const search = filter.search.trim();
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ];
    }

    if (filter.startDate || filter.endDate) {
      where.dueDate = {};
      if (filter.startDate) {
        where.dueDate.gte = new Date(filter.startDate);
      }
      if (filter.endDate) {
        where.dueDate.lte = new Date(filter.endDate);
      }
    }

    const sortBy = filter.sortBy || 'createdAt';
    const sortOrder = filter.sortOrder || 'desc';

    const [total, tasks] = await Promise.all([
      this.prisma.task.count({ where }),
      this.prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
    ]);

    // Enhance tasks with weather in parallel (cached)
    const formattedTasks = await Promise.all(
      tasks.map(async (t) => {
        let weather: WeatherData | null = null;
        if (t.location) {
          weather = await this.weatherService.getWeatherForLocation(t.location);
        }
        return this.formatTask(t, weather);
      }),
    );

    const totalPages = Math.ceil(total / limit);

    return {
      data: formattedTasks,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async findOne(userId: string, taskId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException(`Task with ID "${taskId}" not found`);
    }

    if (task.userId !== userId) {
      throw new ForbiddenException('You do not have permission to access this task');
    }

    let weather: WeatherData | null = null;
    if (task.location) {
      weather = await this.weatherService.getWeatherForLocation(task.location);
    }

    return this.formatTask(task, weather);
  }

  async update(
    userId: string,
    userEmail: string,
    userName: string,
    taskId: string,
    dto: UpdateTaskDto,
  ) {
    const existingTask = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!existingTask) {
      throw new NotFoundException(`Task with ID "${taskId}" not found`);
    }

    if (existingTask.userId !== userId) {
      throw new ForbiddenException('You do not have permission to update this task');
    }

    const data: any = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.priority !== undefined) data.priority = dto.priority;
    if (dto.dueDate !== undefined) data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.location !== undefined) data.location = dto.location;

    if (dto.attachments !== undefined) {
      data.attachments = typeof dto.attachments === 'string'
        ? dto.attachments
        : JSON.stringify(dto.attachments);
    }

    if (dto.tags !== undefined) {
      data.tags = typeof dto.tags === 'string'
        ? dto.tags
        : JSON.stringify(dto.tags);
    }

    const updatedTask = await this.prisma.task.update({
      where: { id: taskId },
      data,
    });

    // Check if task status transitioned to COMPLETED
    if (
      dto.status === 'COMPLETED' &&
      existingTask.status !== 'COMPLETED'
    ) {
      this.emailService
        .sendTaskCompletedEmail(userEmail, userName, {
          title: updatedTask.title,
          priority: updatedTask.priority,
          location: updatedTask.location,
        })
        .catch((err) => this.logger.error('Failed to send task completion email', err));
    }

    let weather: WeatherData | null = null;
    if (updatedTask.location) {
      weather = await this.weatherService.getWeatherForLocation(updatedTask.location);
    }

    return this.formatTask(updatedTask, weather);
  }

  async remove(userId: string, taskId: string) {
    const existingTask = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!existingTask) {
      throw new NotFoundException(`Task with ID "${taskId}" not found`);
    }

    if (existingTask.userId !== userId) {
      throw new ForbiddenException('You do not have permission to delete this task');
    }

    await this.prisma.task.delete({
      where: { id: taskId },
    });

    return {
      message: 'Task deleted successfully',
      id: taskId,
    };
  }

  async getStatsSummary(userId: string) {
    const now = new Date();

    const [total, pending, inProgress, completed, cancelled, overdue, low, medium, high, urgent] =
      await Promise.all([
        this.prisma.task.count({ where: { userId } }),
        this.prisma.task.count({ where: { userId, status: 'PENDING' } }),
        this.prisma.task.count({ where: { userId, status: 'IN_PROGRESS' } }),
        this.prisma.task.count({ where: { userId, status: 'COMPLETED' } }),
        this.prisma.task.count({ where: { userId, status: 'CANCELLED' } }),
        this.prisma.task.count({
          where: {
            userId,
            dueDate: { lt: now },
            status: { notIn: ['COMPLETED', 'CANCELLED'] },
          },
        }),
        this.prisma.task.count({ where: { userId, priority: 'LOW' } }),
        this.prisma.task.count({ where: { userId, priority: 'MEDIUM' } }),
        this.prisma.task.count({ where: { userId, priority: 'HIGH' } }),
        this.prisma.task.count({ where: { userId, priority: 'URGENT' } }),
      ]);

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completionRate,
      statusBreakdown: {
        pending,
        inProgress,
        completed,
        cancelled,
      },
      priorityBreakdown: {
        low,
        medium,
        high,
        urgent,
      },
      overdue,
    };
  }

  private formatTask(task: any, weather?: WeatherData | null) {
    let parsedAttachments = [];
    if (task.attachments) {
      try {
        parsedAttachments = JSON.parse(task.attachments);
      } catch {
        parsedAttachments = [{ url: task.attachments, originalName: 'Attachment' }];
      }
    }

    let parsedTags = [];
    if (task.tags) {
      try {
        parsedTags = JSON.parse(task.tags);
      } catch {
        parsedTags = task.tags.split(',').map((t: string) => t.trim());
      }
    }

    return {
      ...task,
      attachments: parsedAttachments,
      tags: parsedTags,
      weather: weather || null,
    };
  }
}
