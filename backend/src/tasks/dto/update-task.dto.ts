import {
  IsString,
  IsOptional,
  IsIn,
  IsDateString,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTaskDto {
  @ApiPropertyOptional({ example: 'Updated task title' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ example: 'Updated description details' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
    description: 'Updated task status',
  })
  @IsString()
  @IsOptional()
  @IsIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'], {
    message: 'Status must be PENDING, IN_PROGRESS, COMPLETED, or CANCELLED',
  })
  status?: string;

  @ApiPropertyOptional({
    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
    description: 'Updated priority level',
  })
  @IsString()
  @IsOptional()
  @IsIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'], {
    message: 'Priority must be LOW, MEDIUM, HIGH, or URGENT',
  })
  priority?: string;

  @ApiPropertyOptional({ example: '2026-09-10T18:00:00.000Z' })
  @IsDateString({}, { message: 'Due date must be a valid ISO date string' })
  @IsOptional()
  dueDate?: string | null;

  @ApiPropertyOptional({ example: 'New York, NY' })
  @IsString()
  @IsOptional()
  location?: string | null;

  @ApiPropertyOptional({ description: 'Updated attachments' })
  @IsOptional()
  attachments?: any;

  @ApiPropertyOptional({ description: 'Updated tags' })
  @IsOptional()
  tags?: string[] | string;
}
