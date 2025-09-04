import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { NotesService } from './notes.service';
import { CreateNoteDto, UpdateNoteDto } from './dto';
import { Request } from 'express';

@ApiTags('notes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notes')
export class NotesController {
  constructor(private notes: NotesService) {}

  @Post()
  create(@Req() req: Request, @Body() dto: CreateNoteDto) { return this.notes.create((req as any).user, dto); }

  @Get()
  @ApiQuery({ name:'tag', required:false, description:'Comma-separated tags' })
  @ApiQuery({ name:'search', required:false })
  @ApiQuery({ name:'sort', required:false, enum: ['created_at','updated_at','title'] })
  @ApiQuery({ name:'order', required:false, enum: ['ASC','DESC'] })
  findAll(@Req() req: Request, @Query() query: any) { return this.notes.findAllByUser((req as any).user.id, query); }

  @Get(':id')
  findOne(@Req() req: Request, @Param('id') id: string) { return this.notes.findOneByUser((req as any).user.id, id); }

  @Patch(':id')
  update(@Req() req: Request, @Param('id') id: string, @Body() dto: UpdateNoteDto) { return this.notes.update((req as any).user.id, id, dto); }

  @Delete(':id')
  remove(@Req() req: Request, @Param('id') id: string) { return this.notes.remove((req as any).user.id, id); }

  @Get(':id/versions')
  versions(@Req() req: Request, @Param('id') id: string) { return this.notes.versionsFor((req as any).user.id, id); }
}
