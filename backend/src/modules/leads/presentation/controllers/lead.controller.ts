import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { LeadService } from '../../application/services/lead.service';
import { CreateLeadDto } from '../../application/dto/create-lead.dto';
import { UpdateLeadDto } from '../../application/dto/update-lead.dto';
import { LeadCursorQueryDto } from '../../application/dto/lead-cursor-query.dto';
import { Lead } from '../../domain/entities/lead.entity';
import { LeadCursorPage } from '../../domain/repositories/lead.repository';

@Controller('leads')
export class LeadController {
  constructor(private readonly service: LeadService) {}

  @Post('cursor')
  findCursor(@Body() query: LeadCursorQueryDto): Promise<LeadCursorPage> {
    return this.service.findCursor(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string): Promise<Lead | null> {
    return this.service.findById(id);
  }

  @Post('create')
  create(@Body() dto: CreateLeadDto): Promise<Lead> {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateLeadDto): Promise<Lead | null> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseObjectIdPipe) id: string): Promise<Lead | null> {
    return this.service.delete(id);
  }
}
