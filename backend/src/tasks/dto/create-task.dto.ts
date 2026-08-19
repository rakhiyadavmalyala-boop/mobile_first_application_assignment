import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  IsDateString,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTaskDto {
  @ApiProperty({ example: 'Complete quarterly presentation', description: 'Task title' })
  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  title: string;

  @ApiPropertyOptional({
    example: 'Prepare slides for executive team review with market trends',
    description: 'Detailed description of the task',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
    default: 'PENDING',
    description: 'Current task status',
  })
  @IsString()
  @IsOptional()
  @IsIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'], {
    message: 'Status must be PENDING, IN_PROGRESS, COMPLETED, or CANCELLED',
  })
  status?: string;

  @ApiPropertyOptional({
    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
    default: 'MEDIUM',
    description: 'Task priority level',
  })
  @IsString()
  @IsOptional()
  @IsIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'], {
    message: 'Priority must be LOW, MEDIUM, HIGH, or URGENT',
  })
  priority?: string;

  @ApiPropertyOptional({ example: '2026-09-01T15:00:00.000Z', description: 'Task deadline/due date' })
  @IsDateString({}, { message: 'Due date must be a valid ISO date string' })
  @IsOptional()
  dueDate?: string;

  @ApiPropertyOptional({ example: 'San Francisco, CA', description: 'City or place for weather report' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'object' },
    description: 'Array of attachment objects or file URLs',
  })
  @IsOptional()
  attachments?: any;

  @ApiPropertyOptional({
    type: [String],
    example: ['Marketing', 'Q3'],
    description: 'Tags or labels for the task',
  })
  @IsOptional()
  tags?: string[] | string;
}
