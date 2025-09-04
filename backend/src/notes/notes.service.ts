import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity';
import { Tag } from '../tags/tag.entity';
import { TagsService } from '../tags/tags.service';
import { User } from '../users/user.entity';
import { NoteVersion } from './note-version.entity';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note) private notes: Repository<Note>,
    @InjectRepository(NoteVersion) private versions: Repository<NoteVersion>,
    @InjectRepository(Tag) private tagsRepo: Repository<Tag>,
    private tagsService: TagsService
  ) {}

  async create(user: User, dto: any) {
    const note = this.notes.create({
      title: dto.title,
      content: dto.content,
      is_favorite: dto.is_favorite ?? false,
      remind_at: dto.remind_at ? new Date(dto.remind_at) : null,
      user
    });
    if (dto.tags?.length) note.tags = await this.tagsService.findOrCreateByNames(dto.tags);
    const saved = await this.notes.save(note);
    return this.findOneByUser(user.id, saved.id);
  }

  async findAllByUser(userId: string, query: any) {
    const qb = this.notes.createQueryBuilder('note').leftJoinAndSelect('note.tags','tag').leftJoin('note.user','user').where('user.id = :userId',{userId});
    if (query.tag) qb.andWhere('tag.name IN (:...tags)', { tags: String(query.tag).split(',').map((t)=>t.trim().toLowerCase()) });
    if (query.search) qb.andWhere('(note.title LIKE :q OR note.content LIKE :q)', { q: `%${query.search}%` });
    const sort = (query.sort || 'created_at');
    const order = (String(query.order || 'DESC').toUpperCase() === 'ASC') ? 'ASC' : 'DESC';
    qb.orderBy(`note.${sort}`, order as any);
    return qb.getMany();
  }

  async findOneByUser(userId: string, id: string) {
    const note = await this.notes.findOne({ where: { id }, relations: ['tags','user'] });
    if (!note || note.user.id !== userId) throw new NotFoundException('Note not found');
    delete (note as any).user.password;
    return note;
  }

  async update(userId: string, id: string, dto: any) {
    const note = await this.findOneByUser(userId, id);
    const version = this.versions.create({ note: { id: note.id } as any, title: note.title, content: note.content });
    await this.versions.save(version);
    if (dto.title !== undefined) note.title = dto.title;
    if (dto.content !== undefined) note.content = dto.content;
    if (dto.is_favorite !== undefined) note.is_favorite = dto.is_favorite;
    if (dto.remind_at !== undefined) note.remind_at = dto.remind_at ? new Date(dto.remind_at) : null;
    if (dto.tags) note.tags = await this.tagsService.findOrCreateByNames(dto.tags);
    await this.notes.save(note);
    return this.findOneByUser(userId, id);
  }

  async remove(userId: string, id: string) {
    const note = await this.findOneByUser(userId, id);
    await this.notes.remove(note);
    return { success: true };
  }

  async versionsFor(userId: string, id: string) {
    await this.findOneByUser(userId, id);
    return this.versions.find({ where: { note: { id } as any }, order: { created_at: 'DESC' as any } });
  }
}
