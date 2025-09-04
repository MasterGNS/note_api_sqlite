import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotesService } from './notes.service';
import { NotesController } from './notes.controller';
import { Note } from './note.entity';
import { Tag } from '../tags/tag.entity';
import { TagsModule } from '../tags/tags.module';
import { NoteVersion } from './note-version.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Note, Tag, NoteVersion]), TagsModule],
  controllers: [NotesController],
  providers: [NotesService]
})
export class NotesModule {}
