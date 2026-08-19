import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { StorageService } from '../integrations/storage/storage.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly storageService: StorageService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new task with optional location and attachments' })
  @ApiResponse({ status: 201, description: 'Task created successfully' })
  async create(
    @CurrentUser('id') userId: string,
    @CurrentUser('email') userEmail: string,
    @CurrentUser('name') userName: string,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.create(userId, userEmail, userName, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get paginated and filtered tasks for current user',
    description: 'Filter by status, priority, due date range, and search query',
  })
  @ApiResponse({ status: 200, description: 'List of tasks with pagination metadata' })
  async findAll(
    @CurrentUser('id') userId: string,
    @Query() filterDto: FilterTasksDto,
  ) {
    return this.tasksService.findAll(userId, filterDto);
  }

  @Get('stats/summary')
  @ApiOperation({ summary: 'Get aggregated dashboard statistics and completion rate' })
  @ApiResponse({ status: 200, description: 'Aggregated analytics metrics' })
  async getStatsSummary(@CurrentUser('id') userId: string) {
    return this.tasksService.getStatsSummary(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single task with live weather data for its location' })
  @ApiResponse({ status: 200, description: 'Task details with live weather data' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async findOne(
    @CurrentUser('id') userId: string,
    @Param('id') taskId: string,
  ) {
    return this.tasksService.findOne(userId, taskId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing task' })
  @ApiResponse({ status: 200, description: 'Task updated successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async update(
    @CurrentUser('id') userId: string,
    @CurrentUser('email') userEmail: string,
    @CurrentUser('name') userName: string,
    @Param('id') taskId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(userId, userEmail, userName, taskId, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a task' })
  @ApiResponse({ status: 200, description: 'Task deleted successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async remove(
    @CurrentUser('id') userId: string,
    @Param('id') taskId: string,
  ) {
    return this.tasksService.remove(userId, taskId);
  }

  @Post('upload')
  @ApiOperation({ summary: 'Upload file attachment (image, pdf, document)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadAttachment(@UploadedFile() file: Express.Multer.File) {
    return this.storageService.uploadFile(file);
  }
}
