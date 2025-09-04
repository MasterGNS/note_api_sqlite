import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './tag.entity';

@Injectable()
export class TagsService {
  constructor(@InjectRepository(Tag) private repo: Repository<Tag>) {}

  async findOrCreateByNames(names: string[]) {
    const trimmed = names.map(n=>n.trim().toLowerCase()).filter(Boolean);
    if (trimmed.length === 0) return [];
    const existing = await this.repo.find({ where: trimmed.map(name => ({ name })) });
    const existingNames = new Set(existing.map(t => t.name));
    const toCreate = trimmed.filter(n => !existingNames.has(n)).map(name=>this.repo.create({ name }));
    const created = await this.repo.save(toCreate);
    return [...existing, ...created];
  }

  findAll() { return this.repo.find(); }
}
