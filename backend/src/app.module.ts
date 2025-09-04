import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { NotesModule } from './notes/notes.module';
import { TagsModule } from './tags/tags.module';
import { User } from './users/user.entity';
import { Note } from './notes/note.entity';
import { Tag } from './tags/tag.entity';
import { NoteVersion } from './notes/note-version.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.SQLITE_DB || 'data/sqlite.db',
      entities: [User, Note, Tag, NoteVersion],
      synchronize: true,
      logging: false
    }),
    UsersModule,
    AuthModule,
    NotesModule,
    TagsModule
  ]
})
export class AppModule {}
